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
