"use client";

import Link from "next/link";
import { Check, Plus } from "lucide-react";
import { useState, type MouseEvent } from "react";
import { marketPriceCents, type Product } from "@/lib/demo-data";
import { formatZar } from "@/lib/pricing";
import { useCart } from "@/components/CartProvider";

export default function ProductCard({ product }: { product: Product }) {
  const { addItem } = useCart();
  const [justAdded, setJustAdded] = useState(false);
  const priceCents = marketPriceCents(product.supplierPrice);
  const formattedPrice = formatZar(priceCents);

  function handleQuickAdd(event: MouseEvent<HTMLButtonElement>) {
    event.preventDefault();
    event.stopPropagation();
    if (product.stock <= 0) return;
    addItem(
      {
        productId: product.id,
        title: product.title,
        category: product.category,
        supplierName: product.supplier,
        image: product.image,
        unitPriceCents: priceCents,
        maxStock: product.stock,
        isDemo: Boolean(product.isDemo),
      },
      1
    );
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1400);
  }

  return (
    <article className="soft-card overflow-hidden group flex flex-col">
      <Link
        href={`/products/${product.id}`}
        className="flex flex-col flex-1 focus-visible:ring-2"
        aria-label={`${product.title}, ${product.category}, ${formattedPrice}, sold by ${product.supplier}`}
      >
        <div className="relative h-44 sm:h-56 bg-stone-100 overflow-hidden">
          {/* Replace demonstration images with supplier-approved product photos before launch. */}
          <img
            src={product.image}
            alt={product.title}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
          />
          {product.badge && (
            <span className="absolute top-2.5 left-2.5 bg-white/95 rounded-full px-2.5 py-1 text-[10px] font-black text-ink shadow-sm">
              {product.badge}
            </span>
          )}
          {product.isDemo && (
            <span className="absolute top-2.5 right-2.5 bg-ink/80 text-white rounded-full px-2.5 py-1 text-[10px] font-bold">
              Sample
            </span>
          )}
          {product.stock > 0 && product.stock <= 2 && (
            <span className="absolute bottom-2.5 left-2.5 bg-ink text-white rounded-full px-2.5 py-1 text-[10px] font-bold">
              Only {product.stock} left
            </span>
          )}
        </div>
        <div className="p-3.5 flex flex-col flex-1">
          <div className="text-[10px] uppercase tracking-wider text-leaf font-bold truncate">
            {product.category}
          </div>
          <h3 className="font-bold text-sm mt-1 line-clamp-2 min-h-[2.5rem] text-ink">
            {product.title}
          </h3>
          <div className="text-[11px] text-stone-500 mt-1 truncate">Sold by {product.supplier}</div>
          <div className="mt-auto pt-3 flex items-center justify-between gap-2">
            <span className="font-black text-base text-ink">{formattedPrice}</span>
            <button
              type="button"
              onClick={handleQuickAdd}
              disabled={product.stock <= 0}
              aria-label={`Add ${product.title} to cart`}
              className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition disabled:opacity-40 ${
                justAdded
                  ? "border-leaf bg-leaf text-white"
                  : "border-stone-300 bg-white text-ink hover:border-leaf hover:bg-leaf hover:text-white"
              }`}
            >
              {justAdded ? <Check size={16} /> : <Plus size={16} />}
            </button>
          </div>
        </div>
      </Link>
    </article>
  );
}
