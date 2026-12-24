import { NextResponse } from "next/server";
import { createOptionalClient } from "@/lib/supabase/server";
import { isValidUuid, readJsonRecord, readString } from "@/lib/types";

const ALLOWED_STATUSES = ["published", "rejected", "removed"] as const;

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
    return NextResponse.json({ error: "Invalid review id" }, { status: 400 });
  }

  const body = await readJsonRecord(request);
  const status = readString(body, "status");
  if (!ALLOWED_STATUSES.includes(status as (typeof ALLOWED_STATUSES)[number])) {
    return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  }

  const { data, error } = await db
    .from("reviews")
    .update({ status })
    .eq("id", params.id)
    .select("id,status")
    .maybeSingle();

  if (error) {
    console.error("[OPENMARKET] Admin review update failed:", error.code, error.message);
    return NextResponse.json(
      { error: `Review moderation failed: ${error.message}`, code: error.code ?? "SUPABASE_ERROR" },
      { status: 400 }
    );
  }

  if (!data) {
    return NextResponse.json(
      { error: "No review row was updated. Check RLS policies on public.reviews." },
      { status: 404 }
    );
  }

  const { error: auditError } = await db.from("audit_logs").insert({
    actor_user_id: user.id,
    action: `review_${status}`,
    entity_type: "review",
    entity_id: params.id,
    metadata: {},
  });
  if (auditError) {
    console.warn("[OPENMARKET] Audit log insert warning:", auditError.message);
  }

  return NextResponse.json({ review: data });
}
