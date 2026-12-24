import { NextResponse } from "next/server";
import { createOptionalClient } from "@/lib/supabase/server";
import { isValidUuid, readJsonRecord, readNumber, readString } from "@/lib/types";

export async function POST(request: Request) {
  const db = await createOptionalClient();
  if (!db) return NextResponse.json({ error: "Sign in required" }, { status: 401 });

  const {
    data: { user },
  } = await db.auth.getUser();
  if (!user) return NextResponse.json({ error: "Sign in required" }, { status: 401 });

  const { data: supplier } = await db
    .from("suppliers")
    .select("id")
    .eq("owner_user_id", user.id)
    .eq("status", "approved")
    .maybeSingle();

  if (!supplier) {
    return NextResponse.json({ error: "Approved supplier account required" }, { status: 403 });
  }

  const body = await readJsonRecord(request);
  const requestId = readString(body, "requestId");
  const message = readString(body, "message").slice(0, 1500);
  const price = readNumber(body, "price");

  if (
    !isValidUuid(requestId) ||
    message.length < 5 ||
    !Number.isFinite(price) ||
    price <= 0 ||
    price > 10_000_000
  ) {
    return NextResponse.json(
      { error: "Provide a valid request, message and offered price." },
      { status: 400 }
    );
  }

  const { data, error } = await db
    .from("supplier_offers")
    .insert({
      supplier_id: supplier.id,
      request_id: requestId,
      message,
      price_cents: Math.round(price * 100),
      status: "pending",
    })
    .select("id,request_id,message,price_cents,status,created_at")
    .single();

  if (error) {
    return NextResponse.json({ error: "Could not send offer. Please try again." }, { status: 400 });
  }
  return NextResponse.json({ offer: data }, { status: 201 });
}
