"use client";

import Link from "next/link";
import { useState } from "react";
import { ShieldCheck } from "lucide-react";
import { useCart } from "@/components/CartProvider";
import DeliveryQuote from "@/components/DeliveryQuote";
import ProtectedPaymentButton from "@/components/ProtectedPaymentButton";
import { formatZar } from "@/lib/pricing";

export default function CheckoutView() {
  const { items, hydrated, itemCount, subtotalCents, cartFingerprint } = useCart();
  const [deliveryFeeCents, setDeliveryFeeCents] = useState<number | null>(null);
  const [deliveryZone, setDeliveryZone] = useState<string>("");

  const estimatedTotal = subtotalCents + (deliveryFeeCents ?? 0);

  return (
    <div className="grid lg:grid-cols-[1.2fr_.8fr] gap-6 mt-6 items-start">
      <div className="space-y-6">
        <DeliveryQuote
          onQuote={(quote) => {
            if (quote && quote.available && typeof quote.feeCents === "number") {
              setDeliveryFeeCents(quote.feeCents);
              setDeliveryZone(quote.zoneName || "Configured area");
            } else {
              setDeliveryFeeCents(null);
              setDeliveryZone("");
            }
          }}
        />

        <section className="soft-card p-6">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#eef4f1] text-leaf">
              <ShieldCheck size={18} aria-hidden="true" />
            </span>
            <h2 className="font-black text-lg sm:text-xl">Payment protection</h2>
          </div>
          <p className="text-sm text-stone-600 mt-3 leading-6">
            OPENMARKET will use a trusted payment provider. Card details and online banking credentials must be
            entered only on the provider&apos;s secure checkout.
          </p>
          <div className="mt-6">
            <ProtectedPaymentButton cartFingerprint={cartFingerprint} />
          </div>
          <p className="text-xs text-stone-500 mt-5 leading-5">
            Live checkout is intentionally unavailable until the payment provider, order creation, delivery fee
            calculation, supplier settlement and refund workflows are connected and tested. No money will be
            collected on this page yet.
          </p>
        </section>
      </div>

      <aside className="soft-card p-6 lg:sticky lg:top-24">
        <h2 className="font-black text-xl">Order summary</h2>
        {!hydrated ? (
          <div className="h-24 rounded-xl bg-stone-100 animate-pulse mt-4" />
        ) : items.length === 0 ? (
          <div className="mt-4 text-sm text-stone-600">
            <p>Your cart is currently empty.</p>
            <Link href="/products" className="inline-block mt-3 font-bold text-leaf underline">
              Browse products →
            </Link>
          </div>
        ) : (
          <>
            <ul className="divide-y divide-stone-200 mt-4">
              {items.map((item) => (
                <li key={item.productId} className="py-3 flex justify-between gap-3 text-sm">
                  <div className="min-w-0">
                    <p className="font-semibold text-ink truncate">{item.title}</p>
                    <p className="text-xs text-stone-500">
                      Qty {item.quantity} × {formatZar(item.unitPriceCents)}
                    </p>
                  </div>
                  <span className="font-bold shrink-0">{formatZar(item.unitPriceCents * item.quantity)}</span>
                </li>
              ))}
            </ul>
            <dl className="border-t border-stone-200 mt-3 pt-3 space-y-2 text-sm">
              <div className="flex justify-between gap-2">
                <dt className="text-stone-600">Items ({itemCount})</dt>
                <dd className="font-semibold">{formatZar(subtotalCents)}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-stone-600">
                  Delivery{deliveryZone ? ` (${deliveryZone})` : ""}
                </dt>
                <dd className="font-semibold">
                  {deliveryFeeCents !== null ? formatZar(deliveryFeeCents) : "Not confirmed"}
                </dd>
              </div>
              <div className="border-t border-stone-200 pt-2.5 flex justify-between gap-2 text-base font-black">
                <dt>Estimated total</dt>
                <dd>{formatZar(estimatedTotal)}</dd>
              </div>
            </dl>
          </>
        )}
      </aside>
    </div>
  );
}
