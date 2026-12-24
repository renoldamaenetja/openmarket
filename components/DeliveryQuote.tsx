"use client";

import { useState, type FormEvent } from "react";
import { Truck } from "lucide-react";
import { formatZar } from "@/lib/pricing";
import { SOUTH_AFRICAN_PROVINCES, getErrorMessage, type DeliveryQuoteResult } from "@/lib/types";

export default function DeliveryQuote({
  onQuote,
}: {
  onQuote?: (quote: DeliveryQuoteResult | null) => void;
}) {
  const [town, setTown] = useState("");
  const [province, setProvince] = useState<string>("Limpopo");
  const [quote, setQuote] = useState<DeliveryQuoteResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function check(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!town.trim()) {
      setError("Enter your town or suburb.");
      return;
    }
    setBusy(true);
    setError("");
    setQuote(null);
    onQuote?.(null);
    try {
      const response = await fetch("/api/delivery/quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ town: town.trim(), province }),
      });
      const data = (await response.json().catch(() => null)) as
        | (DeliveryQuoteResult & { error?: string })
        | null;
      if (!response.ok || !data) {
        throw new Error(data?.error || "We could not check delivery for this area.");
      }
      setQuote(data);
      onQuote?.(data);
    } catch (err: unknown) {
      setError(getErrorMessage(err, "We could not check delivery for this area."));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="soft-card p-5 sm:p-6" aria-labelledby="delivery-check-title">
      <div className="flex items-center gap-2.5">
        <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#eef4f1] text-leaf">
          <Truck size={18} aria-hidden="true" />
        </span>
        <h2 id="delivery-check-title" className="font-black text-lg sm:text-xl">
          Check delivery to your area
        </h2>
      </div>
      <p className="text-sm text-stone-600 mt-2">
        Delivery is charged separately from the product price. The exact fee and availability are confirmed before
        payment.
      </p>
      <form onSubmit={check} className="grid sm:grid-cols-2 gap-3 mt-4">
        <label className="text-sm font-bold">
          Town or suburb
          <input
            required
            value={town}
            onChange={(e) => setTown(e.target.value)}
            maxLength={100}
            className="input-field mt-1"
            placeholder="e.g. Tzaneen"
          />
        </label>
        <label className="text-sm font-bold">
          Province
          <select
            value={province}
            onChange={(e) => setProvince(e.target.value)}
            className="input-field mt-1"
          >
            {SOUTH_AFRICAN_PROVINCES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>
        <button type="submit" disabled={busy} className="sm:col-span-2 btn-primary">
          {busy ? "Checking…" : "Check delivery availability"}
        </button>
      </form>
      {error && (
        <p role="alert" className="text-sm text-red-700 mt-3">
          {error}
        </p>
      )}
      {quote && (
        <div role="status" className="mt-4 rounded-xl bg-stone-50 border border-stone-200 p-4">
          {quote.available ? (
            <>
              <p className="font-bold text-emerald-800">
                Delivery is listed for {quote.zoneName || town}.
              </p>
              <p className="text-sm mt-1">
                Current delivery fee: <strong>{formatZar(quote.feeCents || 0)}</strong>
              </p>
            </>
          ) : (
            <p className="font-bold text-ink">
              Delivery is not currently configured for this area. Please contact OPENMARKET before placing an order.
            </p>
          )}
          {quote.note && <p className="text-xs text-stone-600 mt-2">{quote.note}</p>}
        </div>
      )}
    </section>
  );
}
