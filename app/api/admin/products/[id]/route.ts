import { NextResponse } from "next/server";
import { createOptionalClient } from "@/lib/supabase/server";
import { isValidHttpUrl, isValidUuid, readJsonRecord, readNumber, readString } from "@/lib/types";

const ALLOWED_STATUSES = ["draft", "pending_review", "active", "rejected", "archived"] as const;

interface AdminProductPatch {
  title?: string;
  description?: string | null;
  category?: string;
  supplier_id?: string;
  base_price_cents?: number;
  stock_quantity?: number;
  image_urls?: string[];
  status?: (typeof ALLOWED_STATUSES)[number];
  updated_at: string;
}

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
    return NextResponse.json({ error: "Invalid product id" }, { status: 400 });
  }

  const body = await readJsonRecord(request);
  if (!body) {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const patch: AdminProductPatch = { updated_at: new Date().toISOString() };

  if ("status" in body) {
    const status = readString(body, "status");
    if (!ALLOWED_STATUSES.includes(status as (typeof ALLOWED_STATUSES)[number])) {
      return NextResponse.json({ error: "Invalid status" }, { status: 400 });
    }
    patch.status = status as (typeof ALLOWED_STATUSES)[number];
  }

  if ("title" in body) {
    const title = readString(body, "title");
    if (title.length < 2 || title.length > 140) {
      return NextResponse.json({ error: "Title must be between 2 and 140 characters." }, { status: 400 });
    }
    patch.title = title;
  }

  if ("description" in body) {
    patch.description = readString(body, "description").slice(0, 5000) || null;
  }

  if ("category" in body) {
    const category = readString(body, "category");
    if (category.length < 2 || category.length > 80) {
      return NextResponse.json({ error: "Choose a valid category." }, { status: 400 });
    }
    patch.category = category;
  }

  if ("supplierId" in body) {
    const supplierId = readString(body, "supplierId");
    if (!isValidUuid(supplierId)) {
      return NextResponse.json({ error: "Invalid supplier id." }, { status: 400 });
    }
    patch.supplier_id = supplierId;
  }

  if ("basePrice" in body) {
    const basePrice = readNumber(body, "basePrice");
    if (!Number.isFinite(basePrice) || basePrice <= 0 || basePrice > 10_000_000) {
      return NextResponse.json({ error: "Enter a valid supplier base price." }, { status: 400 });
    }
    const cents = Math.round(basePrice * 100);
    if (cents <= 0) {
      return NextResponse.json({ error: "Base price must be at least R0.01." }, { status: 400 });
    }
    patch.base_price_cents = cents;
  }

  if ("stock" in body) {
    const stock = readNumber(body, "stock");
    if (!Number.isInteger(stock) || stock < 0 || stock > 100_000) {
      return NextResponse.json({ error: "Stock must be a whole number between 0 and 100 000." }, { status: 400 });
    }
    patch.stock_quantity = stock;
  }

  if ("imageUrls" in body) {
    if (!Array.isArray(body.imageUrls)) {
      return NextResponse.json({ error: "Image URLs must be a list." }, { status: 400 });
    }
    const cleaned: string[] = [];
    for (const item of body.imageUrls) {
      if (typeof item !== "string") continue;
      const trimmed = item.trim();
      if (!trimmed) continue;
      if (!isValidHttpUrl(trimmed)) {
        return NextResponse.json({ error: "Every image URL must start with https:// or http://." }, { status: 400 });
      }
      if (!cleaned.includes(trimmed)) cleaned.push(trimmed);
    }
    if (cleaned.length > 10) {
      return NextResponse.json({ error: "Maximum 10 images per product." }, { status: 400 });
    }
    patch.image_urls = cleaned;
  }

  const { data, error } = await db
    .from("products")
    .update(patch)
    .eq("id", params.id)
    .select("id,supplier_id,title,description,category,base_price_cents,stock_quantity,status,image_urls,created_at")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message || "Product update failed." }, { status: 400 });
  }

  await db.from("audit_logs").insert({
    actor_user_id: user.id,
    action: patch.status ? `product_${patch.status}` : "product_updated",
    entity_type: "product",
    entity_id: params.id,
    metadata: {},
  });

  return NextResponse.json({ product: data });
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
    return NextResponse.json({ error: "Invalid product id" }, { status: 400 });
  }

  const { error } = await db.from("products").delete().eq("id", params.id);
  if (error) {
    return NextResponse.json(
      { error: "Could not delete product (it may be linked to an order). Archive it instead." },
      { status: 400 }
    );
  }

  await db.from("audit_logs").insert({
    actor_user_id: user.id,
    action: "product_deleted",
    entity_type: "product",
    entity_id: params.id,
    metadata: {},
  });

  return NextResponse.json({ ok: true });
}
