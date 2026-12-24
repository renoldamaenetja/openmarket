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
    return NextResponse.json({ error: "Approved supplier required" }, { status: 403 });
  }

  const body = await readJsonRecord(request);
  const title = readString(body, "title").slice(0, 120);
  const description = readString(body, "description").slice(0, 2000);
  const starts = new Date(readString(body, "startsAt"));
  const ends = new Date(readString(body, "endsAt"));
  const price = readNumber(body, "price");
  const capacity = readNumber(body, "capacity");

  if (
    !title ||
    !Number.isFinite(starts.getTime()) ||
    !Number.isFinite(ends.getTime()) ||
    starts <= new Date() ||
    ends <= starts ||
    !Number.isFinite(price) ||
    price <= 0 ||
    !Number.isInteger(capacity) ||
    capacity < 1 ||
    capacity > 30
  ) {
    return NextResponse.json({ error: "Check the appointment details" }, { status: 400 });
  }

  const { data, error } = await db
    .from("lastcall_slots")
    .insert({
      supplier_id: supplier.id,
      service_title: title,
      description: description || null,
      starts_at: starts.toISOString(),
      ends_at: ends.toISOString(),
      price_cents: Math.round(price * 100),
      capacity,
      status: "available",
    })
    .select("id,service_title,description,starts_at,ends_at,price_cents,capacity,status")
    .single();

  if (error) {
    return NextResponse.json({ error: "Could not create appointment" }, { status: 400 });
  }
  return NextResponse.json({ slot: data }, { status: 201 });
}

export async function DELETE(request: Request) {
  const db = await createOptionalClient();
  if (!db) return NextResponse.json({ error: "Sign in required" }, { status: 401 });

  const {
    data: { user },
  } = await db.auth.getUser();
  if (!user) return NextResponse.json({ error: "Sign in required" }, { status: 401 });

  const id = new URL(request.url).searchParams.get("id") ?? "";
  if (!isValidUuid(id)) {
    return NextResponse.json({ error: "Valid slot id required" }, { status: 400 });
  }

  const { data: supplier } = await db
    .from("suppliers")
    .select("id")
    .eq("owner_user_id", user.id)
    .eq("status", "approved")
    .maybeSingle();

  if (!supplier) {
    return NextResponse.json({ error: "Approved supplier required" }, { status: 403 });
  }

  const { error } = await db
    .from("lastcall_slots")
    .delete()
    .eq("id", id)
    .eq("supplier_id", supplier.id)
    .eq("status", "available");

  if (error) {
    return NextResponse.json({ error: "Could not delete slot" }, { status: 400 });
  }
  return NextResponse.json({ ok: true });
}
