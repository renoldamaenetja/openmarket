import { NextResponse } from "next/server";
import { createOptionalClient } from "@/lib/supabase/server";
import { isValidHttpUrl, isValidUuid, readJsonRecord, readNumber, readString } from "@/lib/types";

interface ProductUpdatePatch {
  title?: string;
  description?: string | null;
  category?: string;
  base_price_cents?: number;
  stock_quantity?: number;
  image_urls?: string[];
  status?: "pending_review" | "archived";
  updated_at: string;
}

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  const db = await createOptionalClient();
  if (!db) return NextResponse.json({ error: "Sign in required" }, { status: 401 });

  const {
    data: { user },
  } = await db.auth.getUser();
  if (!user) return NextResponse.json({ error: "Sign in required" }, { status: 401 });

  if (!isValidUuid(params.id)) {
    return NextResponse.json({ error: "Invalid product id" }, { status: 400 });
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
  const patch: ProductUpdatePatch = { updated_at: new Date().toISOString() };
  let needsReReview = false;

  if (body && "title" in body) {
    const title = readString(body, "title");
    if (title.length < 2 || title.length > 140) {
      return NextResponse.json({ error: "Title must be between 2 and 140 characters" }, { status: 400 });
    }
    patch.title = title;
    needsReReview = true;
  }

  if (body && "description" in body) {
    patch.description = readString(body, "description").slice(0, 5000) || null;
    needsReReview = true;
  }

  if (body && "category" in body) {
    const category = readString(body, "category");
    if (category.length < 2 || category.length > 80) {
      return NextResponse.json({ error: "Invalid category" }, { status: 400 });
    }
    patch.category = category;
    needsReReview = true;
  }

  if (body && "basePrice" in body) {
    const price = readNumber(body, "basePrice");
    if (!Number.isFinite(price) || price <= 0 || price > 10_000_000) {
      return NextResponse.json({ error: "Enter a valid base price" }, { status: 400 });
    }
    const cents = Math.round(price * 100);
    if (cents <= 0) {
      return NextResponse.json({ error: "Base price must be at least R0.01" }, { status: 400 });
    }
    patch.base_price_cents = cents;
    needsReReview = true;
  }

  if (body && "stock" in body) {
    const stock = readNumber(body, "stock");
    if (!Number.isInteger(stock) || stock < 0 || stock > 100_000) {
      return NextResponse.json({ error: "Stock must be a whole number from 0 to 100000" }, { status: 400 });
    }
    patch.stock_quantity = stock;
  }

  if (body && "imageUrl" in body) {
    const imageUrl = readString(body, "imageUrl");
    if (imageUrl && !isValidHttpUrl(imageUrl)) {
      return NextResponse.json({ error: "Image URL must start with https:// or http://" }, { status: 400 });
    }
    patch.image_urls = imageUrl ? [imageUrl] : [];
    needsReReview = true;
  }

  if (body?.archive === true) {
    patch.status = "archived";
  } else if (needsReReview) {
    // Suppliers cannot self-approve content/price edits; send back to moderation.
    patch.status = "pending_review";
  }

  const { data, error } = await db
    .from("products")
    .update(patch)
    .eq("id", params.id)
    .eq("supplier_id", supplier.id)
    .select("id,title,description,category,base_price_cents,stock_quantity,status,image_urls")
    .maybeSingle();

  if (error || !data) {
    return NextResponse.json({ error: "Could not update product" }, { status: 400 });
  }

  return NextResponse.json({ product: data });
}
