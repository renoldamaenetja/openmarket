import { NextResponse } from "next/server";
import { createOptionalClient } from "@/lib/supabase/server";
import { isValidUuid, readJsonRecord, readString } from "@/lib/types";

const ALLOWED_STATUSES = ["approved", "rejected", "suspended"] as const;

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  const db = await createOptionalClient();
  if (!db) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const {
    data: { user },
  } = await db.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data: staff } = await db.rpc("current_user_is_staff");
  if (!staff) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  if (!isValidUuid(params.id)) {
    return NextResponse.json({ error: "Invalid supplier id" }, { status: 400 });
  }

  const body = await readJsonRecord(request);
  const status = readString(body, "status");
  if (!ALLOWED_STATUSES.includes(status as (typeof ALLOWED_STATUSES)[number])) {
    return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  }

  let result = await db
    .from("suppliers")
    .update({ status, updated_at: new Date().toISOString() })
    .eq("id", params.id)
    .select("id,business_name,status")
    .maybeSingle();

  // Fallback if the live suppliers table does not have an updated_at column.
  if (result.error?.code === "42703" || result.error?.message?.includes("updated_at")) {
    result = await db
      .from("suppliers")
      .update({ status })
      .eq("id", params.id)
      .select("id,business_name,status")
      .maybeSingle();
  }

  if (result.error) {
    console.error("[OPENMARKET] Admin supplier update failed:", result.error.code, result.error.message);
    return NextResponse.json(
      {
        error: `Supplier update failed: ${result.error.message}`,
        code: result.error.code ?? "SUPABASE_ERROR",
      },
      { status: 400 }
    );
  }

  if (!result.data) {
    return NextResponse.json(
      {
        error:
          "No supplier row was updated. Check RLS UPDATE policies on public.suppliers (see supabase/migrations/20261223_admin_storage_and_rls.sql).",
        code: "RLS_OR_NOT_FOUND",
      },
      { status: 404 }
    );
  }

  const { error: auditError } = await db.from("audit_logs").insert({
    actor_user_id: user.id,
    action: `supplier_${status}`,
    entity_type: "supplier",
    entity_id: params.id,
    metadata: {},
  });
  if (auditError) {
    console.warn("[OPENMARKET] Audit log insert warning:", auditError.message);
  }

  return NextResponse.json({ supplier: result.data });
}


export async function DELETE(_request: Request, { params }: { params: { id: string } }) {
  const db = await createOptionalClient();
  if (!db) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const {
    data: { user },
  } = await db.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data: staff } = await db.rpc("current_user_is_staff");
  if (!staff) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  if (!isValidUuid(params.id)) {
    return NextResponse.json({ error: "Invalid supplier id" }, { status: 400 });
  }

  const { data: supplier, error: supplierError } = await db
    .from("suppliers")
    .select("id,business_name,status")
    .eq("id", params.id)
    .maybeSingle();

  if (supplierError) {
    return NextResponse.json({ error: "Could not verify supplier before deletion." }, { status: 400 });
  }
  if (!supplier) {
    return NextResponse.json({ error: "Supplier not found." }, { status: 404 });
  }
  if (supplier.status !== "rejected") {
    return NextResponse.json({ error: "Only rejected suppliers can be deleted." }, { status: 409 });
  }

  // Preserve product/order history: only remove rejected applications with no linked products.
  const { count, error: productsError } = await db
    .from("products")
    .select("id", { count: "exact", head: true })
    .eq("supplier_id", params.id);

  if (productsError) {
    return NextResponse.json({ error: "Could not check linked products. Nothing was deleted." }, { status: 400 });
  }
  if ((count ?? 0) > 0) {
    return NextResponse.json({
      error: "This supplier has linked products. They must be handled before the supplier record can be deleted.",
    }, { status: 409 });
  }

  const { error: deleteError } = await db.from("suppliers").delete().eq("id", params.id);
  if (deleteError) {
    console.error("[OPENMARKET] Rejected supplier deletion failed:", deleteError.code, deleteError.message);
    return NextResponse.json({ error: "Supplier could not be deleted. Check the supplier delete policy and related records." }, { status: 400 });
  }

  const { error: auditError } = await db.from("audit_logs").insert({
    actor_user_id: user.id,
    action: "supplier_deleted",
    entity_type: "supplier",
    entity_id: params.id,
    metadata: { business_name: supplier.business_name, previous_status: supplier.status },
  });
  if (auditError) console.warn("[OPENMARKET] Supplier deletion audit warning:", auditError.message);

  return NextResponse.json({ deleted: true, id: params.id });
}
