import { NextResponse } from "next/server";
import { createOptionalClient } from "@/lib/supabase/server";
import { isValidHttpUrl, readJsonRecord, readNumber, readString } from "@/lib/types";

export async function POST(request: Request) {
  const db = await createOptionalClient();
  if (!db) return NextResponse.json({ error: "Sign in required" }, { status: 401 });

  const {
    data: { user },
  } = await db.auth.getUser();
  if (!user) return NextResponse.json({ error: "Sign in required" }, { status: 401 });

  const { data: supplier } = await db
    .from("suppliers")
    .select("id,status")
    .eq("owner_user_id", user.id)
    .maybeSingle();

  if (!supplier || supplier.status !== "approved") {
    return NextResponse.json({ error: "An approved supplier account is required" }, { status: 403 });
  }

  const body = await readJsonRecord(request);
  const title = readString(body, "title");
  const description = readString(body, "description").slice(0, 5000);
  const category = readString(body, "category");
  const price = readNumber(body, "basePrice");
  const stock = readNumber(body, "stock");
  const imageUrl = readString(body, "imageUrl");

  if (
    title.length < 2 ||
    title.length > 140 ||
    category.length < 2 ||
    category.length > 80 ||
    !Number.isFinite(price) ||
    price <= 0 ||
    price > 10_000_000 ||
    !Number.isInteger(stock) ||
    stock < 0 ||
    stock > 100_000
  ) {
    return NextResponse.json({ error: "Please check the product details" }, { status: 400 });
  }

  if (imageUrl && !isValidHttpUrl(imageUrl)) {
    return NextResponse.json(
      { error: "Image URL must start with https:// or http://" },
      { status: 400 }
    );
  }

  const basePriceCents = Math.round(price * 100);
  if (basePriceCents <= 0) {
    return NextResponse.json({ error: "Base price must be at least R0.01" }, { status: 400 });
  }

  const { data, error } = await db
    .from("products")
    .insert({
      supplier_id: supplier.id,
      title,
      description: description || null,
      category,
      base_price_cents: basePriceCents,
      stock_quantity: stock,
      image_urls: imageUrl ? [imageUrl] : [],
      status: "pending_review",
    })
    .select("id,title,description,category,base_price_cents,stock_quantity,status,image_urls")
    .single();

  if (error) {
    return NextResponse.json({ error: "Could not save product. Please try again." }, { status: 400 });
  }

  return NextResponse.json({ product: data }, { status: 201 });
}
