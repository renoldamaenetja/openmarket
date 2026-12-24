"use client";

import { useState, type FormEvent } from "react";
import { Trash2 } from "lucide-react";
import { formatZar } from "@/lib/pricing";
import { getErrorMessage, type UnsoldStockOffer } from "@/lib/types";

export default function UnsoldStockManager({
  enabled,
  initial,
}: {
  enabled: boolean;
  initial: UnsoldStockOffer[];
}) {
  const [offers, setOffers] = useState<UnsoldStockOffer[]>(initial);
  const [msg, setMsg] = useState("");
  const [isError, setIsError] = useState(false);
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!enabled || busy) return;
    setBusy(true);
    setMsg("");
    setIsError(false);
    const formElement = event.currentTarget;
    try {
      const form = new FormData(formElement);
      const response = await fetch("/api/supplier/unsold-stock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: form.get("title"),
          description: form.get("description"),
          originalPrice: Number(form.get("originalPrice")),
          clearancePrice: Number(form.get("clearancePrice")),
          quantity: Number(form.get("quantity")),
          endsAt: String(form.get("endsAt") || "").trim(),
        }),
      });
      const data = (await response.json().catch(() => null)) as
        | { offer?: UnsoldStockOffer; error?: string }
        | null;
      if (!response.ok || !data?.offer) {
        throw new Error(data?.error || "Could not publish clearance offer.");
      }
      setOffers((prev) => [data.offer as UnsoldStockOffer, ...prev]);
      formElement.reset();
      setMsg("Clearance offer published.");
    } catch (err: unknown) {
      setIsError(true);
      setMsg(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  async function removeOffer(id: string) {
    if (!enabled || busy) return;
    setBusy(true);
    setMsg("");
    setIsError(false);
    try {
      const response = await fetch(`/api/supplier/unsold-stock?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      if (!response.ok) throw new Error("Could not remove listing.");
      setOffers((prev) => prev.filter((item) => item.id !== id));
      setMsg("Clearance offer removed.");
    } catch (err: unknown) {
      setIsError(true);
      setMsg(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid lg:grid-cols-2 gap-6 mt-6 items-start">
      <form onSubmit={submit} className="soft-card p-5 sm:p-6 grid gap-3.5">
        <h2 className="font-black text-xl">Publish clearance stock</h2>
        {!enabled && (
          <p className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
            Supplier approval is required before publishing clearance offers.
          </p>
        )}
        <label className="text-sm font-bold">
          Item title
          <input required name="title" maxLength={140} className="input-field mt-1" />
        </label>
        <label className="text-sm font-bold">
          Description &amp; condition
          <textarea
            name="description"
            rows={3}
            maxLength={2000}
            placeholder="Reason for clearance, packaging condition and genuine stock notes."
            className="input-field mt-1"
          />
        </label>
        <div className="grid sm:grid-cols-2 gap-3">
          <label className="text-sm font-bold">
            Original price (R)
            <input required name="originalPrice" type="number" min="0.02" step="0.01" className="input-field mt-1" />
          </label>
          <label className="text-sm font-bold">
            Clearance price (R)
            <input required name="clearancePrice" type="number" min="0.01" step="0.01" className="input-field mt-1" />
          </label>
        </div>
        <div className="grid sm:grid-cols-2 gap-3">
          <label className="text-sm font-bold">
            Quantity available
            <input required name="quantity" type="number" min="1" max="100000" step="1" className="input-field mt-1" />
          </label>
          <label className="text-sm font-bold">
            Offer end date (optional)
            <input name="endsAt" type="date" className="input-field mt-1" />
          </label>
        </div>
        <button type="submit" disabled={!enabled || busy} className="btn-leaf">
          {busy ? "Publishing…" : "Publish clearance offer"}
        </button>
        {msg && (
          <p role="status" className={`text-sm ${isError ? "text-red-700" : "text-emerald-800"}`}>
            {msg}
          </p>
        )}
      </form>

      <section className="soft-card p-5 sm:p-6">
        <h2 className="font-black text-xl">Your clearance listings ({offers.length})</h2>
        <div className="divide-y divide-stone-200 mt-4">
          {offers.map((item) => (
            <div className="py-3 flex items-start justify-between gap-3" key={item.id}>
              <div>
                <b className="text-sm">{item.title}</b>
                <p className="text-xs text-stone-500 mt-0.5">
                  {formatZar(item.clearance_price_cents)}{" "}
                  <span className="line-through">{formatZar(item.original_price_cents)}</span> ·{" "}
                  {item.quantity} units
                </p>
              </div>
              {enabled && (
                <button
                  type="button"
                  onClick={() => removeOffer(item.id)}
                  aria-label={`Remove ${item.title}`}
                  className="btn-danger px-3"
                >
                  <Trash2 size={13} />
                </button>
              )}
            </div>
          ))}
          {offers.length === 0 && (
            <p className="text-sm text-stone-500 py-4">No clearance offers yet.</p>
          )}
        </div>
      </section>
    </div>
  );
}
