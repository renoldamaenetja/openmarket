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
  const [deliveryType, setDeliveryType] = useState<"on-campus" | "off-campus">("on-campus");
  const [residenceName, setResidenceName] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [directions, setDirections] = useState("");
  const [town, setTown] = useState("");
  const [province, setProvince] = useState("");
  const [quote, setQuote] = useState<DeliveryQuoteResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function check(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!deliveryAddress.trim()) {
      setError("Enter the exact place or address where you want your order delivered.");
      return;
    }
    if (deliveryType === "off-campus" && (!town.trim() || !province)) {
      setError("Enter the town or suburb and select the province for your delivery address.");
      return;
    }
    setBusy(true);
    setError("");
    setQuote(null);
    onQuote?.(null);
    if (deliveryType === "on-campus") {
      const freeQuote: DeliveryQuoteResult = {
        available: true,
        feeCents: 0,
        zoneName: "On-campus — FREE",
        note: "Free delivery applies to on-campus addresses. Please provide your residence name and exact room, block or meeting-point details.",
      };
      setQuote(freeQuote);
      onQuote?.(freeQuote);
      setBusy(false);
      return;
    }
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
          Choose your delivery location
        </h2>
      </div>
      <p className="text-sm text-stone-600 mt-2">
        Staying on campus? Delivery is FREE. If you are off campus, enter your location so we can check the delivery fee.
      </p>
      <form onSubmit={check} className="grid sm:grid-cols-2 gap-3 mt-4">
        <fieldset className="sm:col-span-2">
          <legend className="text-sm font-bold mb-2">Where should we deliver?</legend>
          <div className="grid sm:grid-cols-2 gap-2">
            <label className="flex items-start gap-2 rounded-xl border border-stone-200 p-3 text-sm">
              <input
                type="radio"
                name="deliveryType"
                value="on-campus"
                checked={deliveryType === "on-campus"}
                onChange={() => {
                  setDeliveryType("on-campus");
                  setQuote(null);
                  onQuote?.(null);
                }}
                className="mt-1"
              />
              <span><strong>On-campus — FREE</strong><span className="block text-xs text-stone-500 mt-1">University campus delivery</span></span>
            </label>
            <label className="flex items-start gap-2 rounded-xl border border-stone-200 p-3 text-sm">
              <input
                type="radio"
                name="deliveryType"
                value="off-campus"
                checked={deliveryType === "off-campus"}
                onChange={() => {
                  setDeliveryType("off-campus");
                  setQuote(null);
                  onQuote?.(null);
                }}
                className="mt-1"
              />
              <span><strong>Off-campus delivery</strong><span className="block text-xs text-stone-500 mt-1">Residence or another address</span></span>
            </label>
          </div>
        </fieldset>
        <label className="text-sm font-bold">
          Residence name (if applicable)
          <input
            value={residenceName}
            onChange={(e) => setResidenceName(e.target.value)}
            maxLength={120}
            className="input-field mt-1"
            placeholder="Enter your residence name"
          />
        </label>
        <label className="text-sm font-bold">
          Exact delivery place / address
          <input
            required
            value={deliveryAddress}
            onChange={(e) => setDeliveryAddress(e.target.value)}
            maxLength={250}
            className="input-field mt-1"
            placeholder="Building, street, room or meeting point"
          />
        </label>
        <label className="sm:col-span-2 text-sm font-bold">
          Location specifications / directions (optional)
          <textarea
            value={directions}
            onChange={(e) => setDirections(e.target.value)}
            maxLength={500}
            rows={2}
            className="input-field mt-1"
            placeholder="e.g. Block B, Room 12, near the main gate; or tell the driver where to meet you."
          />
        </label>
        {deliveryType === "off-campus" && (
          <>
            <label className="text-sm font-bold">
              Town or suburb
              <input
                required
                value={town}
                onChange={(e) => setTown(e.target.value)}
                maxLength={100}
                className="input-field mt-1"
                placeholder="Enter your town or suburb"
              />
            </label>
            <label className="text-sm font-bold">
              Province
              <select
                required
                value={province}
                onChange={(e) => setProvince(e.target.value)}
                className="input-field mt-1"
              >
                <option value="">Select province</option>
                {SOUTH_AFRICAN_PROVINCES.map((item) => (
                  <option key={item} value={item}>{item}</option>
                ))}
              </select>
            </label>
          </>
        )}
        <button type="submit" disabled={busy} className="sm:col-span-2 btn-primary">
          {busy ? "Checking…" : deliveryType === "on-campus" ? "Confirm free campus delivery" : "Check off-campus delivery"}
        </button>
      </form>
      {error && <p role="alert" className="text-sm text-red-700 mt-3">{error}</p>}
      {quote && (
        <div role="status" className="mt-4 rounded-xl bg-stone-50 border border-stone-200 p-4">
          {quote.available ? (
            <>
              <p className="font-bold text-emerald-800">
                {deliveryType === "on-campus" ? "On-campus delivery is FREE." : `Delivery is listed for ${quote.zoneName || town}.`}
              </p>
              <p className="text-sm mt-1">
                Delivery fee: <strong>{formatZar(quote.feeCents || 0)}</strong>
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
