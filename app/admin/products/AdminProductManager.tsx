"use client";

import { useRouter } from "next/navigation";
import { useMemo, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { ImagePlus, Pencil, Plus, Search, Trash2, Upload, X } from "lucide-react";
import { calculateProductPricing, formatZar } from "@/lib/pricing";
import {
  MARKETPLACE_CATEGORIES,
  MARKETPLACE_CLOTHING_FOOTWEAR_CATEGORIES,
  formatStatusLabel,
  getErrorMessage,
  isValidHttpUrl,
  statusBadgeClass,
} from "@/lib/types";

export interface AdminManagedProduct {
  id: string;
  supplier_id: string;
  title: string;
  description: string | null;
  category: string;
  base_price_cents: number;
  stock_quantity: number;
  status: string;
  image_urls: string[] | null;
  created_at: string;
}

export interface AdminSupplierOption {
  id: string;
  business_name: string;
  status: string;
}

interface AdminProductManagerProps {
  initialProducts: AdminManagedProduct[];
  suppliers: AdminSupplierOption[];
}

export default function AdminProductManager({
  initialProducts,
  suppliers,
}: AdminProductManagerProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const saveLock = useRef(false);

  const [products, setProducts] = useState<AdminManagedProduct[]>(initialProducts);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  // Form state
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<string>(MARKETPLACE_CATEGORIES[0]);
  const [supplierId, setSupplierId] = useState<string>(
    suppliers.find((s) => s.status === "approved")?.id ?? suppliers[0]?.id ?? ""
  );
  const [basePrice, setBasePrice] = useState("");
  const [stock, setStock] = useState("1");
  const [status, setStatus] = useState<"active" | "pending_review" | "draft">("active");
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [imageUrlInput, setImageUrlInput] = useState("");

  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);

  const supplierNames = useMemo(() => {
    const map = new Map<string, string>();
    for (const supplier of suppliers) {
      map.set(supplier.id, supplier.business_name);
    }
    return map;
  }, [suppliers]);

  const numericPrice = Number(basePrice);
  const priceCents =
    Number.isFinite(numericPrice) && numericPrice > 0 && numericPrice <= 10_000_000
      ? Math.round(numericPrice * 100)
      : 0;
  const pricing = priceCents > 0 ? calculateProductPricing(priceCents) : null;

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((item) => {
      if (statusFilter !== "all" && item.status !== statusFilter) return false;
      if (q) {
        const supplierLabel = supplierNames.get(item.supplier_id) ?? "";
        const hay = `${item.title} ${item.category} ${item.description ?? ""} ${supplierLabel}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [products, search, statusFilter, supplierNames]);

  function resetForm() {
    setEditingId(null);
    setTitle("");
    setDescription("");
    setCategory(MARKETPLACE_CATEGORIES[0]);
    setSupplierId(suppliers.find((s) => s.status === "approved")?.id ?? suppliers[0]?.id ?? "");
    setBasePrice("");
    setStock("1");
    setStatus("active");
    setImageUrls([]);
    setImageUrlInput("");
  }

  function startEdit(product: AdminManagedProduct) {
    setEditingId(product.id);
    setTitle(product.title);
    setDescription(product.description ?? "");
    setCategory(product.category);
    setSupplierId(product.supplier_id);
    setBasePrice((product.base_price_cents / 100).toFixed(2));
    setStock(String(product.stock_quantity));
    setStatus(
      product.status === "draft" || product.status === "pending_review" || product.status === "active"
        ? product.status
        : "pending_review"
    );
    setImageUrls(Array.isArray(product.image_urls) ? product.image_urls : []);
    setImageUrlInput("");
    setMessage("");
    setIsError(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function addImageUrl() {
    const trimmed = imageUrlInput.trim();
    if (!trimmed) return;
    if (!isValidHttpUrl(trimmed)) {
      setIsError(true);
      setMessage("Image URL must start with https:// or http://.");
      return;
    }
    if (imageUrls.length >= 10) {
      setIsError(true);
      setMessage("Maximum 10 images per product.");
      return;
    }
    if (!imageUrls.includes(trimmed)) {
      setImageUrls((prev) => [...prev, trimmed]);
    }
    setImageUrlInput("");
    setMessage("");
    setIsError(false);
  }

  async function handleFileUpload(event: ChangeEvent<HTMLInputElement>) {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    const remaining = 10 - imageUrls.length;
    if (remaining <= 0) {
      setIsError(true);
      setMessage("Maximum 10 images per product.");
      return;
    }

    setUploading(true);
    setMessage("");
    setIsError(false);

    const selected = Array.from(files).slice(0, remaining);
    const uploaded: string[] = [];

    try {
      for (const file of selected) {
        const formData = new FormData();
        formData.append("file", file);
        const response = await fetch("/api/admin/upload", {
          method: "POST",
          body: formData,
        });
        const data = (await response.json().catch(() => null)) as
          | { url?: string; error?: string }
          | null;
        if (!response.ok || !data?.url) {
          throw new Error(data?.error || "Image upload failed.");
        }
        uploaded.push(data.url);
      }
      setImageUrls((prev) => [...prev, ...uploaded]);
      setMessage(`Uploaded ${uploaded.length} ${uploaded.length === 1 ? "image" : "images"}.`);
    } catch (err: unknown) {
      setIsError(true);
      setMessage(getErrorMessage(err, "Image upload failed."));
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saveLock.current) return;
    saveLock.current = true;
    setSaving(true);
    setMessage("");
    setIsError(false);

    const payload = {
      title: title.trim(),
      description: description.trim(),
      category,
      supplierId: supplierId || undefined,
      basePrice: Number(basePrice),
      stock: Number(stock),
      status,
      imageUrls,
    };

    try {
      const endpoint = editingId ? `/api/admin/products/${editingId}` : "/api/admin/products";
      const method = editingId ? "PATCH" : "POST";
      const response = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await response.json().catch(() => null)) as
        | { product?: AdminManagedProduct; error?: string }
        | null;

      if (!response.ok || !data?.product) {
        throw new Error(data?.error || "Could not save product.");
      }

      const saved = data.product;
      if (editingId) {
        setProducts((prev) => prev.map((item) => (item.id === editingId ? saved : item)));
        setMessage("Product updated.");
      } else {
        setProducts((prev) => [saved, ...prev]);
        setMessage("Product created successfully.");
      }
      resetForm();
      router.refresh();
    } catch (err: unknown) {
      setIsError(true);
      setMessage(getErrorMessage(err, "Could not save product."));
    } finally {
      saveLock.current = false;
      setSaving(false);
    }
  }

  async function quickStatus(id: string, nextStatus: string) {
    setMessage("");
    setIsError(false);
    try {
      const response = await fetch(`/api/admin/products/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = (await response.json().catch(() => null)) as
        | { product?: AdminManagedProduct; error?: string }
        | null;
      if (!response.ok || !data?.product) {
        throw new Error(data?.error || "Status update failed.");
      }
      setProducts((prev) => prev.map((item) => (item.id === id ? (data.product as AdminManagedProduct) : item)));
      setMessage(`Product status changed to ${formatStatusLabel(nextStatus)}.`);
      router.refresh();
    } catch (err: unknown) {
      setIsError(true);
      setMessage(getErrorMessage(err));
    }
  }

  async function handleDelete(id: string, productTitle: string) {
    setMessage("");
    setIsError(false);
    try {
      const response = await fetch(`/api/admin/products/${id}`, { method: "DELETE" });
      const data = (await response.json().catch(() => null)) as { error?: string } | null;
      if (!response.ok) {
        throw new Error(data?.error || "Could not delete product.");
      }
      setProducts((prev) => prev.filter((item) => item.id !== id));
      if (editingId === id) resetForm();
      setMessage(`Deleted "${productTitle}".`);
      router.refresh();
    } catch (err: unknown) {
      setIsError(true);
      setMessage(getErrorMessage(err));
    }
  }

  return (
    <div className="grid lg:grid-cols-[.95fr_1.05fr] gap-6 mt-6 items-start">
      <form onSubmit={handleSubmit} className="soft-card p-5 sm:p-6 grid gap-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-black text-xl inline-flex items-center gap-2">
            {editingId ? <Pencil size={18} className="text-leaf" /> : <Plus size={19} className="text-leaf" />}
            {editingId ? "Edit product" : "Add new product"}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="text-xs font-bold text-stone-500 hover:text-ink inline-flex items-center gap-1"
            >
              <X size={14} /> Cancel edit
            </button>
          )}
        </div>

        {suppliers.length === 0 && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
            No suppliers found yet. Apply or approve at least one supplier account before creating products.
          </div>
        )}

        <label className="text-sm font-bold">
          Product title
          <input
            required
            maxLength={140}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Daily Glow Skincare Set"
            className="input-field mt-1"
          />
        </label>

        <label className="text-sm font-bold">
          Description &amp; product details
          <textarea
            rows={4}
            maxLength={5000}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Include size, materials, ingredients, authenticity notes, sealed packaging or expiry details."
            className="input-field mt-1"
          />
        </label>

        <div className="grid sm:grid-cols-2 gap-3">
          <label className="text-sm font-bold">
            Department / category
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="input-field mt-1"
            >
              <optgroup label="Clothing and Footwear">
                {MARKETPLACE_CLOTHING_FOOTWEAR_CATEGORIES.map((item) => (
                  <option key={item} value={item}>
                    {item.replace("Clothing and Footwear – ", "")}
                  </option>
                ))}
              </optgroup>
              {MARKETPLACE_CATEGORIES.filter(
                (item) => !MARKETPLACE_CLOTHING_FOOTWEAR_CATEGORIES.includes(item as (typeof MARKETPLACE_CLOTHING_FOOTWEAR_CATEGORIES)[number])
              ).map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>

          <label className="text-sm font-bold">
            Supplier
            <select
              required
              value={supplierId}
              onChange={(e) => setSupplierId(e.target.value)}
              className="input-field mt-1"
            >
              <option value="">Choose supplier</option>
              {suppliers.map((supplier) => (
                <option key={supplier.id} value={supplier.id}>
                  {supplier.business_name} ({supplier.status})
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="grid sm:grid-cols-3 gap-3">
          <label className="text-sm font-bold">
            Base price (R)
            <input
              required
              type="number"
              min="0.01"
              max="10000000"
              step="0.01"
              value={basePrice}
              onChange={(e) => setBasePrice(e.target.value)}
              placeholder="200.00"
              className="input-field mt-1"
            />
          </label>

          <label className="text-sm font-bold">
            Stock qty
            <input
              required
              type="number"
              min="0"
              max="100000"
              step="1"
              value={stock}
              onChange={(e) => setStock(e.target.value)}
              className="input-field mt-1"
            />
          </label>

          <label className="text-sm font-bold">
            Visibility
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as "active" | "pending_review" | "draft")}
              className="input-field mt-1"
            >
              <option value="active">Active (Live)</option>
              <option value="pending_review">Pending review</option>
              <option value="draft">Draft (Hidden)</option>
            </select>
          </label>
        </div>

        {pricing && (
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3.5 text-xs text-emerald-900 grid grid-cols-2 sm:grid-cols-4 gap-2">
            <div>
              <span className="block text-[10px] uppercase font-bold opacity-75">Customer price</span>
              <strong>{formatZar(pricing.customerProductPriceCents)}</strong>
            </div>
            <div>
              <span className="block text-[10px] uppercase font-bold opacity-75">Markup (12.5%)</span>
              <strong>{formatZar(pricing.markupCents)}</strong>
            </div>
            <div>
              <span className="block text-[10px] uppercase font-bold opacity-75">Supplier payout</span>
              <strong>{formatZar(pricing.supplierPayoutCents)}</strong>
            </div>
            <div>
              <span className="block text-[10px] uppercase font-bold opacity-75">OPENMARKET markup</span>
              <strong>{formatZar(pricing.openmarketGrossEarningsCents)}</strong>
            </div>
          </div>
        )}

        <div className="space-y-3 border-t border-stone-200 pt-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-bold inline-flex items-center gap-1.5">
              <ImagePlus size={16} className="text-leaf" />
              Product pictures ({imageUrls.length}/10)
            </span>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              multiple
              className="sr-only"
              onChange={handleFileUpload}
              id="admin-product-image-upload"
            />
            <label
              htmlFor="admin-product-image-upload"
              className={`cursor-pointer inline-flex items-center gap-1.5 rounded-full border border-stone-300 bg-white px-3.5 py-2 text-xs font-bold hover:bg-stone-50 ${
                uploading ? "opacity-50 pointer-events-none" : ""
              }`}
            >
              <Upload size={13} />
              {uploading ? "Uploading…" : "Upload files"}
            </label>
          </div>

          <div className="flex gap-2">
            <input
              type="url"
              value={imageUrlInput}
              onChange={(e) => setImageUrlInput(e.target.value)}
              placeholder="Or paste image URL (https://…)"
              className="input-field py-2 text-xs"
            />
            <button
              type="button"
              onClick={addImageUrl}
              className="btn-secondary px-4 py-2 text-xs whitespace-nowrap"
            >
              Add URL
            </button>
          </div>

          {imageUrls.length > 0 && (
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
              {imageUrls.map((url, index) => (
                <div
                  key={`${url}-${index}`}
                  className="relative group aspect-square rounded-xl overflow-hidden border border-stone-200 bg-stone-100"
                >
                  <img src={url} alt={`Product photo ${index + 1}`} className="w-full h-full object-cover" />
                  {index === 0 && (
                    <span className="absolute bottom-1 left-1 rounded bg-ink/85 px-1.5 py-0.5 text-[10px] font-bold text-white">
                      Main
                    </span>
                  )}
                  <button
                    type="button"
                    aria-label={`Remove image ${index + 1}`}
                    onClick={() => setImageUrls((prev) => prev.filter((_, i) => i !== index))}
                    className="absolute top-1 right-1 inline-flex h-6 w-6 items-center justify-center rounded-full bg-white/95 text-red-700 shadow"
                  >
                    <X size={12} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <button type="submit" disabled={saving || uploading} className="btn-leaf w-full">
          {saving ? "Saving…" : editingId ? "Save product changes" : "Add product to catalogue"}
        </button>

        {message && (
          <p
            role="status"
            aria-live="polite"
            className={`text-sm rounded-xl border p-3 ${
              isError
                ? "border-red-200 bg-red-50 text-red-800"
                : "border-emerald-200 bg-emerald-50 text-emerald-900"
            }`}
          >
            {message}
          </p>
        )}
      </form>

      <section className="soft-card p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-black text-xl">Catalogue ({filteredProducts.length})</h2>
        </div>

        <div className="grid sm:grid-cols-[1fr_160px] gap-2.5 mt-4">
          <label className="relative block">
            <span className="sr-only">Search admin products</span>
            <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search title, category or supplier…"
              className="input-field pl-9 py-2 text-xs"
            />
          </label>
          <select
            aria-label="Filter products by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="input-field py-2 text-xs"
          >
            <option value="all">All statuses</option>
            <option value="active">Active</option>
            <option value="pending_review">Pending review</option>
            <option value="draft">Draft</option>
            <option value="rejected">Rejected</option>
            <option value="archived">Archived</option>
          </select>
        </div>

        <div className="divide-y divide-stone-200 mt-4">
          {filteredProducts.map((product) => {
            const thumb = product.image_urls?.[0];
            return (
              <article key={product.id} className="py-4 flex gap-3 items-start">
                <div className="h-16 w-16 shrink-0 rounded-xl bg-stone-100 border border-stone-200 overflow-hidden">
                  {thumb ? (
                    <img src={thumb} alt={product.title} className="h-full w-full object-cover" />
                  ) : (
                    <div className="h-full w-full flex items-center justify-center text-[10px] text-stone-400 font-semibold">
                      No photo
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-bold text-sm truncate">{product.title}</h3>
                    <span className={`badge ${statusBadgeClass(product.status)}`}>
                      {formatStatusLabel(product.status)}
                    </span>
                  </div>
                  <p className="text-xs text-stone-500 mt-0.5">
                    {product.category} · {supplierNames.get(product.supplier_id) ?? "Supplier"} · Base{" "}
                    {formatZar(product.base_price_cents)} · {product.stock_quantity} in stock
                  </p>
                  <div className="flex flex-wrap gap-1.5 mt-2.5">
                    <button
                      type="button"
                      onClick={() => startEdit(product)}
                      className="inline-flex items-center gap-1 rounded-full border border-stone-300 bg-white px-3 py-1 text-xs font-bold hover:bg-stone-100"
                    >
                      <Pencil size={11} /> Edit
                    </button>
                    {product.status !== "active" && (
                      <button
                        type="button"
                        onClick={() => quickStatus(product.id, "active")}
                        className="rounded-full border border-emerald-300 bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-900 hover:bg-emerald-100"
                      >
                        Publish
                      </button>
                    )}
                    {product.status !== "archived" && (
                      <button
                        type="button"
                        onClick={() => quickStatus(product.id, "archived")}
                        className="rounded-full border border-stone-300 bg-white px-3 py-1 text-xs font-bold text-stone-700 hover:bg-stone-100"
                      >
                        Archive
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleDelete(product.id, product.title)}
                      className="inline-flex items-center gap-1 rounded-full border border-red-200 bg-red-50 px-3 py-1 text-xs font-bold text-red-800 hover:bg-red-100"
                    >
                      <Trash2 size={11} /> Delete
                    </button>
                  </div>
                </div>
              </article>
            );
          })}

          {filteredProducts.length === 0 && (
            <p className="text-sm text-stone-500 py-6 text-center">
              No products match the current filter.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
