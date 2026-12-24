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
  const title = readString(body, "title").slice(0, 140);
  const description = readString(body, "description").slice(0, 2000);
  const originalPrice = readNumber(body, "originalPrice");
  const clearancePrice = readNumber(body, "clearancePrice");
  const quantity = readNumber(body, "quantity");
  const endsAtRaw = readString(body, "endsAt");

  if (
    title.length < 2 ||
    !Number.isFinite(originalPrice) ||
    originalPrice <= 0 ||
    !Number.isFinite(clearancePrice) ||
    clearancePrice <= 0 ||
    clearancePrice >= originalPrice ||
    !Number.isInteger(quantity) ||
    quantity < 1 ||
    quantity > 100_000
  ) {
    return NextResponse.json(
      { error: "Check listing details. Clearance price must be lower than the genuine original price." },
      { status: 400 }
    );
  }

  let endsAt: string | null = null;
  if (endsAtRaw) {
    const parsed = new Date(endsAtRaw);
    if (!Number.isFinite(parsed.getTime()) || parsed <= new Date()) {
      return NextResponse.json({ error: "End date must be in the future." }, { status: 400 });
    }
    endsAt = parsed.toISOString();
  }

  const { data, error } = await db
    .from("unsold_stock")
    .insert({
      supplier_id: supplier.id,
      title,
      description: description || null,
      original_price_cents: Math.round(originalPrice * 100),
      clearance_price_cents: Math.round(clearancePrice * 100),
      quantity,
      ends_at: endsAt,
      status: "active",
    })
    .select("id,title,description,original_price_cents,clearance_price_cents,quantity,ends_at,status")
    .single();

  if (error) {
    return NextResponse.json({ error: "Could not publish clearance listing." }, { status: 400 });
  }
  return NextResponse.json({ offer: data }, { status: 201 });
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
    return NextResponse.json({ error: "Valid listing id required" }, { status: 400 });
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
    .from("unsold_stock")
    .delete()
    .eq("id", id)
    .eq("supplier_id", supplier.id);

  if (error) {
    return NextResponse.json({ error: "Could not remove listing." }, { status: 400 });
  }
  return NextResponse.json({ ok: true });
}
