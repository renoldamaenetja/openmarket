import { NextResponse } from "next/server";
import { createOptionalClient } from "@/lib/supabase/server";
import { isValidUuid, readJsonRecord, readString } from "@/lib/types";

const ALLOWED_TRANSITIONS = {
  accepted: ["awaiting_supplier"],
  preparing: ["accepted"],
  dispatched: ["preparing"],
  delivered: ["dispatched"],
} as const;

type NextFulfilmentStatus = keyof typeof ALLOWED_TRANSITIONS;

interface FulfilmentUpdatePatch {
  status: NextFulfilmentStatus;
  updated_at: string;
  accepted_at?: string;
  dispatched_at?: string;
  delivered_at?: string;
  tracking_reference?: string;
  carrier?: string;
}

function isNextFulfilmentStatus(value: string): value is NextFulfilmentStatus {
  return value in ALLOWED_TRANSITIONS;
}

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  const db = await createOptionalClient();
  if (!db) return NextResponse.json({ error: "Sign in required" }, { status: 401 });

  const {
    data: { user },
  } = await db.auth.getUser();
  if (!user) return NextResponse.json({ error: "Sign in required" }, { status: 401 });

  if (!isValidUuid(params.id)) {
    return NextResponse.json({ error: "Invalid fulfilment id" }, { status: 400 });
  }

  const { data: supplier } = await db
    .from("suppliers")
    .select("id,status")
    .eq("owner_user_id", user.id)
    .eq("status", "approved")
    .maybeSingle();

  if (!supplier) {
    return NextResponse.json({ error: "Approved supplier account required" }, { status: 403 });
  }

  const body = await readJsonRecord(request);
  const statusRaw = readString(body, "status");
  if (!isNextFulfilmentStatus(statusRaw)) {
    return NextResponse.json({ error: "Unsupported status" }, { status: 400 });
  }

  const { data: current } = await db
    .from("fulfilments")
    .select("id,status")
    .eq("id", params.id)
    .eq("supplier_id", supplier.id)
    .maybeSingle();

  const allowedPrevious: readonly string[] = ALLOWED_TRANSITIONS[statusRaw];
  if (!current || !allowedPrevious.includes(current.status)) {
    return NextResponse.json({ error: "Invalid fulfilment transition" }, { status: 409 });
  }

  const now = new Date().toISOString();
  const patch: FulfilmentUpdatePatch = { status: statusRaw, updated_at: now };

  if (statusRaw === "accepted") patch.accepted_at = now;
  if (statusRaw === "dispatched") {
    patch.dispatched_at = now;
    patch.tracking_reference = readString(body, "trackingReference").slice(0, 120);
    patch.carrier = readString(body, "carrier").slice(0, 80);
  }
  if (statusRaw === "delivered") patch.delivered_at = now;

  const { data, error } = await db
    .from("fulfilments")
    .update(patch)
    .eq("id", params.id)
    .eq("supplier_id", supplier.id)
    .select("id,status,tracking_reference,carrier")
    .single();

  if (error) {
    return NextResponse.json({ error: "Could not update fulfilment" }, { status: 400 });
  }
  return NextResponse.json({ fulfilment: data });
}
