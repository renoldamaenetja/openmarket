"use client";

import { useState } from "react";
import { Calculator } from "lucide-react";
import { calculateProductPricing, formatZar } from "@/lib/pricing";

export default function SupplierPricingCalculator() {
  const [basePriceInput, setBasePriceInput] = useState("200");
  const numeric = Number(basePriceInput);
  const cents = Number.isFinite(numeric) && numeric > 0 && numeric <= 10_000_000 ? Math.round(numeric * 100) : 0;
  const breakdown = cents > 0 ? calculateProductPricing(cents) : null;

  return (
    <section className="soft-card p-6 mt-5" aria-labelledby="pricing-calc-title">
      <div className="flex items-center gap-2.5">
        <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#eef4f1] text-leaf">
          <Calculator size={18} aria-hidden="true" />
        </span>
        <h2 id="pricing-calc-title" className="font-black text-xl">
          Transparent pricing calculator
        </h2>
      </div>
      <p className="text-sm text-stone-600 mt-2">
        Enter a sample supplier base price to preview the customer-facing price, 12.5% commission and estimated
        payout before other costs.
      </p>

      <label className="block text-sm font-bold mt-4 max-w-xs">
        Supplier base price (R)
        <input
          type="number"
          min="0.01"
          max="10000000"
          step="0.01"
          inputMode="decimal"
          value={basePriceInput}
          onChange={(e) => setBasePriceInput(e.target.value)}
          className="input-field mt-1.5"
        />
      </label>

      {breakdown && (
        <dl className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5">
          <div className="rounded-xl bg-stone-50 border border-stone-200 p-3.5">
            <dt className="text-[11px] font-bold uppercase tracking-wide text-stone-500">Customer price</dt>
            <dd className="font-black text-lg mt-1 text-ink">
              {formatZar(breakdown.customerProductPriceCents)}
            </dd>
            <dd className="text-[11px] text-stone-500">+8.5% markup ({formatZar(breakdown.markupCents)})</dd>
          </div>
          <div className="rounded-xl bg-stone-50 border border-stone-200 p-3.5">
            <dt className="text-[11px] font-bold uppercase tracking-wide text-stone-500">Commission</dt>
            <dd className="font-black text-lg mt-1 text-ink">{formatZar(breakdown.commissionCents)}</dd>
            <dd className="text-[11px] text-stone-500">12.5% of base price</dd>
          </div>
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3.5">
            <dt className="text-[11px] font-bold uppercase tracking-wide text-emerald-800">Supplier payout</dt>
            <dd className="font-black text-lg mt-1 text-emerald-900">
              {formatZar(breakdown.supplierPayoutCents)}
            </dd>
            <dd className="text-[11px] text-emerald-800">Before other agreed costs</dd>
          </div>
          <div className="rounded-xl bg-stone-50 border border-stone-200 p-3.5">
            <dt className="text-[11px] font-bold uppercase tracking-wide text-stone-500">Platform gross</dt>
            <dd className="font-black text-lg mt-1 text-ink">
              {formatZar(breakdown.openmarketGrossEarningsCents)}
            </dd>
            <dd className="text-[11px] text-stone-500">Before fees, refunds &amp; tax</dd>
          </div>
        </dl>
      )}
    </section>
  );
}
