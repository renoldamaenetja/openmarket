import { createOptionalClient } from "@/lib/supabase/server";
import type { Product } from "@/lib/demo-data";
import type { CustomerRequestRow, LastCallSlot, ProductReview, UnsoldStockOffer } from "@/lib/types";

const FALLBACK_IMAGE = "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=900&q=80";

interface ProductRow {
  id: string;
  supplier_id: string;
  supplier: { business_name: string } | { business_name: string }[] | null;
  title: string;
  description: string | null;
  category: string;
  base_price_cents: number;
  stock_quantity: number;
  image_urls: string[] | null;
}

function mapProductRow(row: ProductRow): Product {
  return {
    id: row.id,
    title: row.title,
    category: row.category,
    supplier: Array.isArray(row.supplier) ? row.supplier[0]?.business_name || "Marketplace supplier" : row.supplier?.business_name || "Marketplace supplier",
    supplierId: row.supplier_id,
    supplierPrice: Number(row.base_price_cents) / 100,
    image: row.image_urls?.[0] || FALLBACK_IMAGE,
    images: Array.isArray(row.image_urls) && row.image_urls.length > 0 ? row.image_urls : [FALLBACK_IMAGE],
    description: row.description || "",
    stock: row.stock_quantity,
    isDemo: false,
  };
}

let lastPermissionWarningAt = 0;

function logCatalogueError(context: string, message: string): void {
  const now = Date.now();
  // Avoid spamming console logs on every navigation when a Supabase RLS permission issue is present.
  if (message.includes("permission denied for function is_admin")) {
    if (now - lastPermissionWarningAt > 60_000) {
      lastPermissionWarningAt = now;
      console.warn(
        `[OPENMARKET] ${context}: ${message}. Run supabase/migrations/20261223_fix_is_admin_rls_permissions.sql in Supabase SQL Editor.`
      );
    }
    return;
  }
  console.error(`[OPENMARKET] ${context}: ${message}`);
}

export async function getActiveProducts(): Promise<Product[]> {
  try {
    const supabase = await createOptionalClient();
    if (!supabase) return [];

    const { data, error } = await supabase
      .from("products")
      .select("id,supplier_id,supplier:suppliers(business_name),title,description,category,base_price_cents,stock_quantity,image_urls")
      .eq("status", "active")
      .gt("stock_quantity", 0)
      .order("created_at", { ascending: false })
      .limit(80);

    if (error) {
      logCatalogueError("Catalogue query failed", error.message);
      return [];
    }

    return ((data as ProductRow[] | null) ?? []).map(mapProductRow);
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Unknown error";
    logCatalogueError("Catalogue unavailable", msg);
    return [];
  }
}

export async function getActiveProductById(id: string): Promise<Product | null> {
  try {
    const supabase = await createOptionalClient();
    if (!supabase) return null;

    const { data, error } = await supabase
      .from("products")
      .select("id,title,description,category,base_price_cents,stock_quantity,image_urls")
      .eq("id", id)
      .eq("status", "active")
      .maybeSingle();

    if (error) {
      logCatalogueError("Product detail query failed", error.message);
      return null;
    }
    if (!data) return null;
    return mapProductRow(data as ProductRow);
  } catch {
    return null;
  }
}

export async function getPublishedProductReviews(productId: string): Promise<ProductReview[]> {
  try {
    const supabase = await createOptionalClient();
    if (!supabase) return [];

    const { data, error } = await supabase
      .from("reviews")
      .select("id,rating,review_text,created_at")
      .eq("product_id", productId)
      .eq("status", "published")
      .order("created_at", { ascending: false })
      .limit(30);

    if (error) return [];
    return (data as ProductReview[] | null) ?? [];
  } catch {
    return [];
  }
}

export async function getActiveLastCallSlots(): Promise<LastCallSlot[]> {
  try {
    const supabase = await createOptionalClient();
    if (!supabase) return [];

    const { data, error } = await supabase
      .from("lastcall_slots")
      .select("id,service_title,description,starts_at,ends_at,price_cents,capacity,status")
      .eq("status", "available")
      .gt("starts_at", new Date().toISOString())
      .order("starts_at", { ascending: true })
      .limit(60);

    if (error) return [];
    return (data as LastCallSlot[] | null) ?? [];
  } catch {
    return [];
  }
}

export async function getActiveUnsoldStock(): Promise<UnsoldStockOffer[]> {
  try {
    const supabase = await createOptionalClient();
    if (!supabase) return [];

    const { data, error } = await supabase
      .from("unsold_stock")
      .select("id,title,description,original_price_cents,clearance_price_cents,quantity,ends_at,status")
      .eq("status", "active")
      .gt("quantity", 0)
      .order("created_at", { ascending: false })
      .limit(60);

    if (error) return [];
    const now = Date.now();
    return ((data as UnsoldStockOffer[] | null) ?? []).filter(
      (offer) => !offer.ends_at || new Date(offer.ends_at).getTime() > now
    );
  } catch {
    return [];
  }
}

export async function getOpenCustomerRequests(): Promise<CustomerRequestRow[]> {
  try {
    const supabase = await createOptionalClient();
    if (!supabase) return [];

    const { data, error } = await supabase
      .from("customer_requests")
      .select("id,title,description,category,budget_cents,province,town,status,created_at")
      .eq("status", "open")
      .order("created_at", { ascending: false })
      .limit(30);

    if (error) return [];
    return (data as CustomerRequestRow[] | null) ?? [];
  } catch {
    return [];
  }
}
