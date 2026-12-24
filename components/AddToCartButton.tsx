"use client";

import Link from "next/link";
import { useState } from "react";
import { Check, Minus, Plus, ShoppingBag } from "lucide-react";
import { useCart } from "@/components/CartProvider";

interface AddToCartButtonProps {
  productId: string;
  title: string;
  category: string;
  supplierName: string;
  image: string;
  unitPriceCents: number;
  maxStock: number;
  isDemo: boolean;
}

export default function AddToCartButton({
  productId,
  title,
  category,
  supplierName,
  image,
  unitPriceCents,
  maxStock,
  isDemo,
}: AddToCartButtonProps) {
  const { addItem } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  const outOfStock = maxStock <= 0;

  function handleAdd() {
    if (outOfStock) return;
    addItem(
      { productId, title, category, supplierName, image, unitPriceCents, maxStock, isDemo },
      quantity
    );
    setAdded(true);
    window.setTimeout(() => setAdded(false), 2500);
  }

  return (
    <div className="mt-7 space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <div
          className="inline-flex items-center rounded-full border border-stone-300 bg-white p-1"
          aria-label="Quantity selector"
        >
          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full hover:bg-stone-100 disabled:opacity-40"
            aria-label="Decrease quantity"
            disabled={outOfStock || quantity <= 1}
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
          >
            <Minus size={16} />
          </button>
          <span className="w-10 text-center text-sm font-bold" aria-live="polite">
            {outOfStock ? 0 : quantity}
          </span>
          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full hover:bg-stone-100 disabled:opacity-40"
            aria-label="Increase quantity"
            disabled={outOfStock || quantity >= maxStock}
            onClick={() => setQuantity((q) => Math.min(maxStock, q + 1))}
          >
            <Plus size={16} />
          </button>
        </div>

        <button
          type="button"
          onClick={handleAdd}
          disabled={outOfStock}
          className="btn-leaf flex-1 min-w-[200px] px-7"
        >
          {added ? <Check size={18} /> : <ShoppingBag size={18} />}
          {outOfStock ? "Out of stock" : added ? "Added to cart" : "Add to cart"}
        </button>
      </div>

      {added && (
        <div role="status" aria-live="polite" className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
          <span>
            Added <strong>{quantity}</strong> × {title} to your cart.
          </span>
          <Link href="/cart" className="font-bold underline">
            View cart →
          </Link>
        </div>
      )}
    </div>
  );
}
