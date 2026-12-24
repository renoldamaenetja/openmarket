"use client";

import Link from "next/link";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useState } from "react";
import { useCart } from "@/components/CartProvider";
import DeliveryQuote from "@/components/DeliveryQuote";
import { formatZar } from "@/lib/pricing";

export default function CartView() {
  const { items, hydrated, itemCount, subtotalCents, updateQuantity, removeItem, clearCart } = useCart();
  const [deliveryFeeCents, setDeliveryFeeCents] = useState<number | null>(null);

  if (!hydrated) {
    return (
      <div className="soft-card p-8 animate-pulse">
        <div className="h-5 w-40 rounded bg-stone-200" />
        <div className="h-24 w-full rounded bg-stone-100 mt-4" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="soft-card p-10 text-center max-w-xl mx-auto">
        <div className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-full bg-stone-100 text-stone-500">
          <ShoppingBag size={24} />
        </div>
        <h2 className="text-2xl font-black mt-4">Your cart is empty</h2>
        <p className="text-sm text-stone-600 mt-2">
          Browse products from independent local businesses and add items here when you&apos;re ready.
        </p>
        <Link href="/products" className="btn-leaf mt-6">
          Explore products
        </Link>
      </div>
    );
  }

  const estimatedTotalCents = subtotalCents + (deliveryFeeCents ?? 0);

  return (
    <div className="grid lg:grid-cols-[1.25fr_.75fr] gap-6 items-start">
      <div className="space-y-4">
        <div className="soft-card divide-y divide-stone-200 overflow-hidden">
          {items.map((item) => (
            <div key={item.productId} className="p-4 sm:p-5 flex gap-4">
              <Link
                href={`/products/${item.productId}`}
                className="h-20 w-20 sm:h-24 sm:w-24 shrink-0 overflow-hidden rounded-xl bg-stone-100 border border-stone-200"
              >
                <img src={item.image} alt={item.title} className="h-full w-full object-cover" />
              </Link>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <Link href={`/products/${item.productId}`} className="font-bold text-sm sm:text-base hover:text-leaf line-clamp-2">
                      {item.title}
                    </Link>
                    <p className="text-xs text-stone-500 mt-0.5">
                      {item.category} · {item.supplierName}
                      {item.isDemo ? " · Sample item" : ""}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeItem(item.productId)}
                    aria-label={`Remove ${item.title} from cart`}
                    className="rounded-full p-2 text-stone-400 hover:bg-red-50 hover:text-red-700 transition shrink-0"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                  <div className="inline-flex items-center rounded-full border border-stone-300 bg-white">
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                      aria-label={`Decrease quantity of ${item.title}`}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-full hover:bg-stone-100"
                    >
                      <Minus size={14} />
                    </button>
                    <span className="w-8 text-center text-sm font-bold">{item.quantity}</span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                      disabled={item.quantity >= item.maxStock}
                      aria-label={`Increase quantity of ${item.title}`}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-full hover:bg-stone-100 disabled:opacity-40"
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                  <div className="text-right">
                    <div className="font-black text-sm sm:text-base">
                      {formatZar(item.unitPriceCents * item.quantity)}
                    </div>
                    <div className="text-[11px] text-stone-500">{formatZar(item.unitPriceCents)} each</div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 px-1">
          <Link href="/products" className="text-sm font-bold text-leaf hover:underline">
            ← Continue shopping
          </Link>
          <button type="button" onClick={clearCart} className="text-xs font-bold text-stone-500 hover:text-red-700 underline">
            Clear cart
          </button>
        </div>

        <DeliveryQuote
          onQuote={(quote) => {
            if (quote && quote.available && typeof quote.feeCents === "number") {
              setDeliveryFeeCents(quote.feeCents);
            } else {
              setDeliveryFeeCents(null);
            }
          }}
        />
      </div>

      <aside className="soft-card p-6 lg:sticky lg:top-24">
        <h2 className="font-black text-xl">Order summary</h2>
        <dl className="mt-4 space-y-2.5 text-sm">
          <div className="flex justify-between gap-2">
            <dt className="text-stone-600">
              Items ({itemCount})
            </dt>
            <dd className="font-semibold">{formatZar(subtotalCents)}</dd>
          </div>
          <div className="flex justify-between gap-2">
            <dt className="text-stone-600">Delivery</dt>
            <dd className="font-semibold">
              {deliveryFeeCents !== null ? formatZar(deliveryFeeCents) : "Check area"}
            </dd>
          </div>
          <div className="border-t border-stone-200 pt-3 flex justify-between gap-2 text-base font-black">
            <dt>{deliveryFeeCents !== null ? "Estimated total" : "Subtotal"}</dt>
            <dd>{formatZar(estimatedTotalCents)}</dd>
          </div>
        </dl>

        <Link href="/checkout" className="btn-primary w-full mt-6">
          Continue to checkout review
        </Link>

        <p className="text-xs text-stone-500 mt-4 leading-5">
          Do not enter card details or online banking credentials on OPENMARKET. Live payments remain disabled until
          our verified payment provider is connected.
        </p>
      </aside>
    </div>
  );
}
