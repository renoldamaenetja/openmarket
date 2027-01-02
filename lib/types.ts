export const SOUTH_AFRICAN_PROVINCES = [
  "Limpopo",
  "Gauteng",
  "Mpumalanga",
  "KwaZulu-Natal",
  "Western Cape",
  "Eastern Cape",
  "Free State",
  "North West",
  "Northern Cape",
] as const;

export type Province = (typeof SOUTH_AFRICAN_PROVINCES)[number];

export const MARKETPLACE_CLOTHING_FOOTWEAR_CATEGORIES = [
  "Clothing and Footwear – T-shirts",
  "Clothing and Footwear – Trousers",
  "Clothing and Footwear – Graduation regalia",
  "Clothing and Footwear – Sneakers",
  "Clothing and Footwear – Women's clothing",
  "Clothing and Footwear – Men's clothing",
] as const;

export const MARKETPLACE_CLOTHING_CATEGORIES = MARKETPLACE_CLOTHING_FOOTWEAR_CATEGORIES;

export const MARKETPLACE_ELECTRONICS_CATEGORIES = [
  "Electronics – iPhones",
  "Electronics – Androids",
] as const;

export const MARKETPLACE_CATEGORIES = [
  "Beauty & skincare",
  ...MARKETPLACE_CLOTHING_CATEGORIES,
  "Artificial flowers",
  "Bags & accessories",
  "Perfumes",
  "Home décor",
  "Electronics",
  ...MARKETPLACE_ELECTRONICS_CATEGORIES,
  "Hair & beauty tools",
  "Gifts & occasions",
  "Toys & games",
  "Stationery",
  "Automotive",
  "Tools & hardware",
  "Sports & fitness",
] as const;

export type SupplierStatus = "pending" | "approved" | "rejected" | "suspended";
export type ProductStatus = "draft" | "pending_review" | "active" | "rejected" | "archived";
export type FulfilmentStatus = "awaiting_supplier" | "accepted" | "preparing" | "dispatched" | "delivered" | "cancelled";
export type ReviewStatus = "pending" | "published" | "rejected" | "removed";
export type ReturnIssueType = "damaged" | "defective" | "wrong_item" | "missing_item" | "change_of_mind" | "other";
export type ReturnStatus = "received" | "under_review" | "return_arranged" | "inspection" | "remedy_approved" | "closed" | "rejected";

export interface ProductSpec {
  label: string;
  value: string;
}

export const COMMON_SPEC_PRESETS = [
  "Height",
  "Length",
  "Width",
  "Weight",
  "Battery life",
  "Material",
  "Colour",
  "Volume / Size",
  "Warranty",
  "Power / Charging",
  "Connectivity",
  "In the box",
  "Ingredients",
  "Expiry date",
] as const;

export interface CartItem {
  productId: string;
  title: string;
  category: string;
  supplierName: string;
  image: string;
  unitPriceCents: number;
  quantity: number;
  maxStock: number;
  isDemo: boolean;
}

export interface ProductReview {
  id: string;
  rating: number;
  review_text: string | null;
  created_at: string;
}

export interface LastCallSlot {
  id: string;
  service_title: string;
  description: string | null;
  starts_at: string;
  ends_at: string;
  price_cents: number;
  capacity: number;
  status?: string;
}

export interface UnsoldStockOffer {
  id: string;
  title: string;
  description: string | null;
  original_price_cents: number;
  clearance_price_cents: number;
  quantity: number;
  ends_at: string | null;
  status?: string;
}

export interface SupplierProductRow {
  id: string;
  title: string;
  description: string | null;
  category: string;
  base_price_cents: number;
  stock_quantity: number;
  status: string;
  image_urls?: string[] | null;
}

export interface FulfilmentRow {
  id: string;
  order_id: string;
  status: string;
  tracking_reference: string | null;
  carrier?: string | null;
  created_at: string;
}

export interface CustomerRequestRow {
  id: string;
  title: string;
  description: string;
  category: string;
  budget_cents: number | null;
  province: string | null;
  town: string | null;
  status: string;
  created_at: string;
}

export interface SupplierOfferRow {
  id: string;
  request_id: string;
  message: string;
  price_cents: number;
  status: string;
  created_at: string;
}

export interface OrderItemRow {
  id: string;
  product_title_snapshot: string;
  quantity: number;
  customer_unit_price_cents: number;
}

export interface OrderRow {
  id: string;
  order_number: string;
  status: string;
  subtotal_cents: number;
  delivery_total_cents: number;
  total_cents: number;
  created_at: string;
  order_items: OrderItemRow[] | null;
}

export interface NotificationRow {
  id: string;
  title: string;
  body: string | null;
  read_at: string | null;
  created_at: string;
}

export interface DeliveryZoneRow {
  id: string;
  zone_name: string;
  town: string;
  province: string;
  fee_cents: number;
  coverage_note?: string | null;
  is_active: boolean;
}

export interface ReturnRequestRow {
  id: string;
  order_reference: string;
  product_title: string | null;
  issue_type: string;
  status: string;
  created_at: string;
}

export interface DeliveryQuoteResult {
  available: boolean;
  feeCents?: number;
  zoneName?: string;
  note?: string;
}

export function getErrorMessage(error: unknown, fallback = "Something went wrong. Please try again."): string {
  if (error instanceof Error && error.message.trim()) return error.message;
  if (typeof error === "object" && error !== null && "message" in error) {
    const msg = (error as { message?: unknown }).message;
    if (typeof msg === "string" && msg.trim()) return msg;
  }
  return fallback;
}

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isValidUuid(value: string): boolean {
  return UUID_REGEX.test(value);
}

export function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function isValidImageUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith("/uploads/products/") && !trimmed.includes("..") && !trimmed.startsWith("//")) {
    return /^\/uploads\/products\/[a-zA-Z0-9._-]+$/.test(trimmed);
  }
  return isValidHttpUrl(trimmed);
}

const SPECS_DELIMITER = "\n\n--- Specifications ---\n";

export function normalizeProductSpecs(raw: unknown): ProductSpec[] {
  if (!Array.isArray(raw)) return [];
  const specs: ProductSpec[] = [];
  for (const item of raw) {
    if (typeof item !== "object" || item === null) continue;
    const record = item as Record<string, unknown>;
    const label = typeof record.label === "string" ? record.label.trim().slice(0, 60) : "";
    const value = typeof record.value === "string" ? record.value.trim().slice(0, 200) : "";
    if (!label || !value) continue;
    specs.push({ label, value });
    if (specs.length >= 30) break;
  }
  return specs;
}

export function extractSpecsFromDescription(
  rawDescription: string | null | undefined,
  columnSpecs?: unknown
): { description: string; specifications: ProductSpec[] } {
  const safeDesc = rawDescription ?? "";
  const explicitSpecs = normalizeProductSpecs(columnSpecs);

  const markerIndex = safeDesc.indexOf(SPECS_DELIMITER);
  if (markerIndex === -1) {
    return { description: safeDesc, specifications: explicitSpecs };
  }

  const cleanDescription = safeDesc.slice(0, markerIndex).trim();
  if (explicitSpecs.length > 0) {
    return { description: cleanDescription, specifications: explicitSpecs };
  }

  const specsBlock = safeDesc.slice(markerIndex + SPECS_DELIMITER.length);
  const parsed: ProductSpec[] = [];
  for (const line of specsBlock.split("\n")) {
    const sep = line.indexOf(":");
    if (sep <= 0) continue;
    const label = line.slice(0, sep).trim().slice(0, 60);
    const value = line.slice(sep + 1).trim().slice(0, 200);
    if (label && value) {
      parsed.push({ label, value });
    }
    if (parsed.length >= 30) break;
  }
  return { description: cleanDescription, specifications: parsed };
}

export function mergeSpecsIntoDescription(description: string, specs: ProductSpec[]): string {
  const base = description.trim();
  const cleanSpecs = normalizeProductSpecs(specs);
  if (cleanSpecs.length === 0) return base;
  const lines = cleanSpecs.map((spec) => `${spec.label}: ${spec.value}`).join("\n");
  return base ? `${base}${SPECS_DELIMITER}${lines}` : `${SPECS_DELIMITER.trimStart()}${lines}`;
}

export async function readJsonRecord(request: Request): Promise<Record<string, unknown> | null> {
  try {
    const value: unknown = await request.json();
    if (typeof value === "object" && value !== null && !Array.isArray(value)) {
      return value as Record<string, unknown>;
    }
    return null;
  } catch {
    return null;
  }
}

export function readString(record: Record<string, unknown> | null, key: string): string {
  const value = record?.[key];
  return typeof value === "string" ? value.trim() : "";
}

export function readNumber(record: Record<string, unknown> | null, key: string): number {
  const value = record?.[key];
  return typeof value === "number" ? value : Number(value);
}

export function formatStatusLabel(status: string): string {
  return status.replaceAll("_", " ").replace(/^\w/, (ch) => ch.toUpperCase());
}

export function statusBadgeClass(status: string): string {
  switch (status) {
    case "active":
    case "approved":
    case "published":
    case "available":
    case "delivered":
    case "remedy_approved":
    case "closed":
      return "bg-emerald-50 text-emerald-800 border-emerald-200";
    case "pending":
    case "pending_review":
    case "awaiting_supplier":
    case "received":
    case "under_review":
    case "inspection":
    case "accepted":
    case "preparing":
    case "dispatched":
    case "return_arranged":
      return "bg-amber-50 text-amber-800 border-amber-200";
    case "rejected":
    case "suspended":
    case "removed":
    case "cancelled":
    case "archived":
      return "bg-red-50 text-red-800 border-red-200";
    default:
      return "bg-stone-100 text-stone-700 border-stone-200";
  }
}
