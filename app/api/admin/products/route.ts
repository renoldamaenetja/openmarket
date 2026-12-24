import { NextResponse } from "next/server";
import { createOptionalClient } from "@/lib/supabase/server";
import { isValidHttpUrl, isValidUuid, readJsonRecord, readNumber, readString } from "@/lib/types";

const ALLOWED_CREATE_STATUSES = ["active", "pending_review", "draft"] as const;

function parseImageUrls(record: Record<string, unknown> | null): { urls: string[]; error?: string } {
  if (!record || !("imageUrls" in record)) return { urls: [] };
  const raw = record.imageUrls;
  if (!Array.isArray(raw)) {
    return { urls: [], error: "Image URLs must be a list." };
  }
  const cleaned: string[] = [];
  for (const item of raw) {
    if (typeof item !== "string") continue;
    const trimmed = item.trim();
    if (!trimmed) continue;
    if (!isValidHttpUrl(trimmed)) {
      return { urls: [], error: "Every image URL must start with https:// or http://." };
    }
    if (!cleaned.includes(trimmed)) {
      cleaned.push(trimmed);
    }
  }
  if (cleaned.length > 10) {
    return { urls: [], error: "You can attach up to 10 images per product." };
  }
  return { urls: cleaned };
}

export async function GET() {
  const db = await createOptionalClient();
  if (!db) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const {
    data: { user },
  } = await db.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data: staff } = await db.rpc("current_user_is_staff");
  if (!staff) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { data, error } = await db
    .from("products")
    .select("id,supplier_id,title,description,category,base_price_cents,stock_quantity,status,image_urls,created_at")
    .order("created_at", { ascending: false })
    .limit(200);

  if (error) {
    return NextResponse.json({ error: "Could not load products." }, { status: 400 });
  }
  return NextResponse.json({ products: data ?? [] });
}

export async function POST(request: Request) {
  const db = await createOptionalClient();
  if (!db) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const {
    data: { user },
  } = await db.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data: staff } = await db.rpc("current_user_is_staff");
  if (!staff) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await readJsonRecord(request);
  const title = readString(body, "title");
  const description = readString(body, "description").slice(0, 5000);
  const category = readString(body, "category");
  const supplierId = readString(body, "supplierId");
  const basePrice = readNumber(body, "basePrice");
  const stock = readNumber(body, "stock");
  const statusRaw = readString(body, "status") || "pending_review";

  if (title.length < 2 || title.length > 140) {
    return NextResponse.json({ error: "Title must be between 2 and 140 characters." }, { status: 400 });
  }
  if (category.length < 2 || category.length > 80) {
    return NextResponse.json({ error: "Choose a valid category." }, { status: 400 });
  }
  if (!Number.isFinite(basePrice) || basePrice <= 0 || basePrice > 10_000_000) {
    return NextResponse.json({ error: "Enter a valid supplier base price." }, { status: 400 });
  }
  const basePriceCents = Math.round(basePrice * 100);
  if (basePriceCents <= 0) {
    return NextResponse.json({ error: "Base price must be at least R0.01." }, { status: 400 });
  }
  if (!Number.isInteger(stock) || stock < 0 || stock > 100_000) {
    return NextResponse.json({ error: "Stock must be a whole number between 0 and 100 000." }, { status: 400 });
  }
  if (!ALLOWED_CREATE_STATUSES.includes(statusRaw as (typeof ALLOWED_CREATE_STATUSES)[number])) {
    return NextResponse.json({ error: "Invalid product status." }, { status: 400 });
  }
  if (supplierId && !isValidUuid(supplierId)) {
    return NextResponse.json({ error: "Selected supplier ID is invalid." }, { status: 400 });
  }

  const parsedImages = parseImageUrls(body);
  if (parsedImages.error) {
    return NextResponse.json({ error: parsedImages.error }, { status: 400 });
  }

  // If no supplierId supplied, try linking to the first approved supplier so FK constraints stay satisfied.
  let resolvedSupplierId = supplierId;
  if (!resolvedSupplierId) {
    const { data: firstSupplier } = await db
      .from("suppliers")
      .select("id")
      .eq("status", "approved")
      .order("created_at", { ascending: true })
      .limit(1)
      .maybeSingle();
    if (firstSupplier?.id) {
      resolvedSupplierId = firstSupplier.id;
    }
  }

  if (!resolvedSupplierId) {
    return NextResponse.json(
      { error: "Select a supplier first (create or approve at least one supplier in Admin)." },
      { status: 400 }
    );
  }

  const { data, error } = await db
    .from("products")
    .insert({
      supplier_id: resolvedSupplierId,
      title,
      description: description || null,
      category,
      base_price_cents: basePriceCents,
      stock_quantity: stock,
      image_urls: parsedImages.urls,
      status: statusRaw,
    })
    .select("id,supplier_id,title,description,category,base_price_cents,stock_quantity,status,image_urls,created_at")
    .single();

  if (error) {
    return NextResponse.json(
      { error: error.message || "Could not create product. Check supplier and RLS policies." },
      { status: 400 }
    );
  }

  await db.from("audit_logs").insert({
    actor_user_id: user.id,
    action: "product_created",
    entity_type: "product",
    entity_id: data.id,
    metadata: { status: statusRaw },
  });

  return NextResponse.json({ product: data }, { status: 201 });
}
