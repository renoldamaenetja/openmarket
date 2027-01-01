"use client";

import { useRef, useState, type FormEvent } from "react";
import { Archive, Pencil, X } from "lucide-react";
import { calculateProductPricing, formatZar } from "@/lib/pricing";
import {
  MARKETPLACE_CATEGORIES,
  MARKETPLACE_CLOTHING_FOOTWEAR_CATEGORIES,
  formatStatusLabel,
  getErrorMessage,
  statusBadgeClass,
  type SupplierProductRow,
} from "@/lib/types";

export default function ProductManager({
  enabled,
  products: initial,
}: {
  enabled: boolean;
  products: SupplierProductRow[];
}) {
  const [products, setProducts] = useState<SupplierProductRow[]>(initial);
  const [editing, setEditing] = useState<SupplierProductRow | null>(null);
  const [basePricePreview, setBasePricePreview] = useState("");
  const [busy, setBusy] = useState(false);
  const submitLock = useRef(false);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);

  const previewNumeric = Number(basePricePreview);
  const previewCents =
    Number.isFinite(previewNumeric) && previewNumeric > 0 && previewNumeric <= 10_000_000
      ? Math.round(previewNumeric * 100)
      : 0;
  const pricing = previewCents > 0 ? calculateProductPricing(previewCents) : null;

  async function submitCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!enabled || submitLock.current) return;
    submitLock.current = true;
    setBusy(true);
    setMessage("");
    setIsError(false);
    const formElement = event.currentTarget;
    try {
      const form = new FormData(formElement);
      const response = await fetch("/api/supplier/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: form.get("title"),
          description: form.get("description"),
          category: form.get("category"),
          basePrice: Number(form.get("price")),
          stock: Number(form.get("stock")),
          imageUrl: String(form.get("imageUrl") || "").trim(),
        }),
      });
      const data = (await response.json().catch(() => null)) as
        | { product?: SupplierProductRow; error?: string }
        | null;
      if (!response.ok || !data?.product) {
        throw new Error(data?.error || "Could not submit product.");
      }
      setProducts((prev) => [data.product as SupplierProductRow, ...prev]);
      formElement.reset();
      setBasePricePreview("");
      setMessage("Product submitted for review.");
    } catch (err: unknown) {
      setIsError(true);
      setMessage(getErrorMessage(err));
    } finally {
      submitLock.current = false;
      setBusy(false);
    }
  }

  async function submitEdit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editing || !enabled || submitLock.current) return;
    submitLock.current = true;
    setBusy(true);
    setMessage("");
    setIsError(false);
    try {
      const form = new FormData(event.currentTarget);
      const response = await fetch(`/api/supplier/products/${editing.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: form.get("title"),
          description: form.get("description"),
          category: form.get("category"),
          basePrice: Number(form.get("price")),
          stock: Number(form.get("stock")),
          imageUrl: String(form.get("imageUrl") || "").trim(),
        }),
      });
      const data = (await response.json().catch(() => null)) as
        | { product?: SupplierProductRow; error?: string }
        | null;
      if (!response.ok || !data?.product) {
        throw new Error(data?.error || "Could not update product.");
      }
      setProducts((prev) =>
        prev.map((item) => (item.id === editing.id ? (data.product as SupplierProductRow) : item))
      );
      setEditing(null);
      setMessage("Product updated and sent for moderation review.");
    } catch (err: unknown) {
      setIsError(true);
      setMessage(getErrorMessage(err));
    } finally {
      submitLock.current = false;
      setBusy(false);
    }
  }

  async function archiveProduct(id: string) {
    if (!enabled || busy) return;
    setBusy(true);
    setMessage("");
    setIsError(false);
    try {
      const response = await fetch(`/api/supplier/products/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ archive: true }),
      });
      const data = (await response.json().catch(() => null)) as
        | { product?: SupplierProductRow; error?: string }
        | null;
      if (!response.ok || !data?.product) {
        throw new Error(data?.error || "Could not archive product.");
      }
      setProducts((prev) =>
        prev.map((item) => (item.id === id ? (data.product as SupplierProductRow) : item))
      );
      setMessage("Product archived.");
    } catch (err: unknown) {
      setIsError(true);
      setMessage(getErrorMessage(err));
    } finally {
      submitLock.current = false;
      setBusy(false);
    }
  }

  return (
    <div className="grid lg:grid-cols-[.95fr_1.05fr] gap-6 mt-6 items-start">
      <form
        onSubmit={editing ? submitEdit : submitCreate}
        key={editing ? editing.id : "new"}
        className="soft-card p-5 sm:p-6 grid gap-3.5"
      >
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-black text-xl">{editing ? "Edit product" : "Add a product"}</h2>
          {editing && (
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="text-xs font-bold text-stone-500 hover:text-ink inline-flex items-center gap-1"
            >
              <X size={14} /> Cancel
            </button>
          )}
        </div>
        {!enabled && (
          <p className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
            Supplier approval is required before listing or editing products.
          </p>
        )}
        <label className="text-sm font-bold">
          Product name
          <input
            required
            name="title"
            maxLength={140}
            defaultValue={editing?.title || ""}
            placeholder="e.g. Woven leather tote bag"
            className="input-field mt-1"
          />
        </label>
        <label className="text-sm font-bold">
          Description
          <textarea
            name="description"
            rows={3}
            maxLength={5000}
            defaultValue={editing?.description || ""}
            placeholder="Accurate details, materials, size, authenticity or sealed-packaging notes."
            className="input-field mt-1"
          />
        </label>
        <label className="text-sm font-bold">
          Category
          <select
            name="category"
            required
            defaultValue={editing?.category || MARKETPLACE_CATEGORIES[0]}
            className="input-field mt-1"
          >
            <optgroup label="Clothing and Footwear">
              {MARKETPLACE_CLOTHING_FOOTWEAR_CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category.replace("Clothing and Footwear – ", "")}
                </option>
              ))}
            </optgroup>
            {MARKETPLACE_CATEGORIES.filter(
              (category) => !MARKETPLACE_CLOTHING_FOOTWEAR_CATEGORIES.includes(category as (typeof MARKETPLACE_CLOTHING_FOOTWEAR_CATEGORIES)[number])
            ).map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </label>
        <div className="grid sm:grid-cols-2 gap-3">
          <label className="text-sm font-bold">
            Supplier base price (R)
            <input
              required
              name="price"
              type="number"
              min="0.01"
              max="10000000"
              step="0.01"
              defaultValue={editing ? (editing.base_price_cents / 100).toFixed(2) : ""}
              onChange={(e) => setBasePricePreview(e.target.value)}
              className="input-field mt-1"
            />
          </label>
          <label className="text-sm font-bold">
            Stock quantity
            <input
              required
              name="stock"
              type="number"
              min="0"
              max="100000"
              step="1"
              defaultValue={editing?.stock_quantity ?? 1}
              className="input-field mt-1"
            />
          </label>
        </div>

        {pricing && (
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs text-emerald-900 grid grid-cols-3 gap-2">
            <div>
              <span className="block text-[10px] uppercase font-bold opacity-75">Customer price</span>
              <strong>{formatZar(pricing.customerProductPriceCents)}</strong>
            </div>
            <div>
              <span className="block text-[10px] uppercase font-bold opacity-75">OPENMARKET markup (12.5%)</span>
              <strong>{formatZar(pricing.markupCents)}</strong>
            </div>
            <div>
              <span className="block text-[10px] uppercase font-bold opacity-75">Est. payout</span>
              <strong>{formatZar(pricing.supplierPayoutCents)}</strong>
            </div>
          </div>
        )}

        <label className="text-sm font-bold">
          Product image URL (optional)
          <input
            name="imageUrl"
            type="url"
            defaultValue={editing?.image_urls?.[0] || ""}
            placeholder="https://…"
            className="input-field mt-1"
          />
        </label>

        <button type="submit" disabled={!enabled || busy} className="btn-leaf">
          {busy ? "Saving…" : editing ? "Save changes for review" : "Submit for approval"}
        </button>
        {message && (
          <p role="status" className={`text-sm ${isError ? "text-red-700" : "text-emerald-800"}`}>
            {message}
          </p>
        )}
      </form>

      <section className="soft-card p-5 sm:p-6">
        <h2 className="font-black text-xl">Existing listings ({products.length})</h2>
        <div className="divide-y divide-stone-200 mt-4">
          {products.map((product) => (
            <div key={product.id} className="py-3.5 flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <b className="text-sm">{product.title}</b>
                  <span className={`badge ${statusBadgeClass(product.status)}`}>
                    {formatStatusLabel(product.status)}
                  </span>
                </div>
                <p className="text-xs text-stone-500 mt-1">
                  {product.category} · {product.stock_quantity} units · Base {formatZar(product.base_price_cents)}
                </p>
              </div>
              {enabled && (
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setEditing(product);
                      setBasePricePreview((product.base_price_cents / 100).toFixed(2));
                      setMessage("");
                    }}
                    className="inline-flex items-center gap-1 rounded-full border border-stone-300 px-3 py-1.5 text-xs font-bold hover:bg-stone-50"
                  >
                    <Pencil size={12} /> Edit
                  </button>
                  {product.status !== "archived" && (
                    <button
                      type="button"
                      onClick={() => archiveProduct(product.id)}
                      className="inline-flex items-center gap-1 rounded-full border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-bold text-red-800 hover:bg-red-100"
                    >
                      <Archive size={12} /> Archive
                    </button>
                  )}
                </div>
              )}
            </div>
          ))}
          {products.length === 0 && (
            <p className="text-sm text-stone-500 mt-4">No listings yet.</p>
          )}
        </div>
      </section>
    </div>
  );
}
