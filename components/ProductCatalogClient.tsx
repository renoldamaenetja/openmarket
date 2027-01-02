"use client";

import { useMemo, useState } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { marketPriceCents, type Product } from "@/lib/demo-data";
import { MARKETPLACE_CLOTHING_CATEGORIES, MARKETPLACE_ELECTRONICS_CATEGORIES } from "@/lib/types";
import ProductCard from "@/components/ProductCard";

type SortOption = "featured" | "price-asc" | "price-desc" | "name-asc";

interface ProductCatalogClientProps {
  products: Product[];
  categories: string[];
  initialCategory?: string;
  initialQuery?: string;
  initialDealsOnly?: boolean;
  isLiveCatalogue: boolean;
}

export default function ProductCatalogClient({
  products,
  categories,
  initialCategory = "",
  initialQuery = "",
  initialDealsOnly = false,
  isLiveCatalogue,
}: ProductCatalogClientProps) {
  const [query, setQuery] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [dealsOnly, setDealsOnly] = useState(initialDealsOnly);
  const [sort, setSort] = useState<SortOption>("featured");

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    const list = products.filter((product) => {
      if (selectedCategory === "Clothing and Footwear") {
        if (!product.category.startsWith("Clothing and Footwear – ")) return false;
      } else if (selectedCategory === "Electronics") {
        if (product.category !== "Electronics" && !product.category.startsWith("Electronics – ")) return false;
      } else if (selectedCategory && product.category !== selectedCategory) return false;
      if (dealsOnly && !product.badge && product.stock > 2) return false;
      if (normalized) {
        const haystack = `${product.title} ${product.category} ${product.description} ${product.supplier}`.toLowerCase();
        if (!haystack.includes(normalized)) return false;
      }
      return true;
    });

    if (sort === "price-asc") {
      return [...list].sort((a, b) => marketPriceCents(a.supplierPrice) - marketPriceCents(b.supplierPrice));
    }
    if (sort === "price-desc") {
      return [...list].sort((a, b) => marketPriceCents(b.supplierPrice) - marketPriceCents(a.supplierPrice));
    }
    if (sort === "name-asc") {
      return [...list].sort((a, b) => a.title.localeCompare(b.title));
    }
    return list;
  }, [products, query, selectedCategory, dealsOnly, sort]);

  const hasFilters = Boolean(query.trim() || selectedCategory || dealsOnly || sort !== "featured");

  function clearFilters() {
    setQuery("");
    setSelectedCategory("");
    setDealsOnly(false);
    setSort("featured");
  }

  return (
    <div>
      {!isLiveCatalogue && (
        <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
          Showing sample products until approved supplier listings are connected from Supabase.
        </div>
      )}

      <div id="search" className="mt-6 grid gap-3 sm:grid-cols-[1fr_auto_auto] items-center">
        <label className="relative block">
          <span className="mb-2 block text-sm font-extrabold text-ink">Search OPENMARKET</span>
          <Search size={17} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search products, categories or stores…"
            className="input-field pl-10 pr-9"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-stone-400 hover:bg-stone-100 hover:text-ink"
            >
              <X size={15} />
            </button>
          )}
        </label>

        <label className="flex items-center gap-2 text-sm font-semibold text-stone-700">
          <SlidersHorizontal size={15} className="text-stone-500 shrink-0" />
          <span className="sr-only">Sort products</span>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortOption)}
            className="input-field sm:w-44"
          >
            <option value="featured">Sort: Featured</option>
            <option value="price-asc">Price: Low to high</option>
            <option value="price-desc">Price: High to low</option>
            <option value="name-asc">Name: A to Z</option>
          </select>
        </label>

        <button
          type="button"
          aria-pressed={dealsOnly}
          onClick={() => setDealsOnly((prev) => !prev)}
          className={`min-h-[44px] rounded-xl border px-4 text-xs font-bold transition whitespace-nowrap ${
            dealsOnly
              ? "border-leaf bg-leaf text-white"
              : "border-stone-300 bg-white text-ink hover:bg-stone-50"
          }`}
        >
          Highlights &amp; low stock
        </button>
      </div>

      <div className="py-5" role="group" aria-label="Filter by department">
        <div className="flex gap-2 overflow-x-auto whitespace-nowrap pb-2 scrollbar-thin">
          <button
            type="button"
            onClick={() => setSelectedCategory("")}
            className={`shrink-0 rounded-full border px-4 py-2 text-xs font-bold transition min-h-[38px] ${
              !selectedCategory
                ? "border-ink bg-ink text-white"
                : "border-stone-300 bg-white text-ink hover:bg-stone-50"
            }`}
          >
            All departments
          </button>
          {categories.filter((category) =>
            !category.startsWith("Clothing and Footwear – ") &&
            !category.startsWith("Electronics – ") &&
            category !== "Fashion & footwear"
          ).map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => setSelectedCategory(category)}
              className={`shrink-0 rounded-full border px-4 py-2 text-xs font-bold transition min-h-[38px] ${
                selectedCategory === category
                  ? "border-ink bg-ink text-white"
                  : "border-stone-300 bg-white text-ink hover:bg-stone-50"
              }`}
            >
              {category}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setSelectedCategory("Clothing and Footwear")}
            aria-pressed={selectedCategory === "Clothing and Footwear"}
            className={`shrink-0 rounded-full border px-4 py-2 text-xs font-bold transition min-h-[38px] ${
              selectedCategory === "Clothing and Footwear"
                ? "border-ink bg-ink text-white"
                : "border-stone-300 bg-white text-ink hover:bg-stone-50"
            }`}
          >
            Clothing and Footwear
          </button>
        </div>
        {(selectedCategory === "Clothing and Footwear" || selectedCategory.startsWith("Clothing and Footwear – ")) && (
          <div className="mt-3 rounded-2xl border border-stone-200 bg-white p-3" aria-label="Clothing and Footwear subcategories">
            <div className="mb-2 text-xs font-extrabold uppercase tracking-wide text-stone-500">Clothing and Footwear</div>
            <div className="flex gap-2 overflow-x-auto whitespace-nowrap pb-1 scrollbar-thin">
              {MARKETPLACE_CLOTHING_CATEGORIES.map((category) => {
                const label = category.replace("Clothing and Footwear – ", "");
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setSelectedCategory(category)}
                    aria-pressed={selectedCategory === category}
                    className={`shrink-0 rounded-full border px-4 py-2 text-xs font-bold transition min-h-[38px] ${
                      selectedCategory === category
                        ? "border-ink bg-ink text-white"
                        : "border-stone-300 bg-white text-ink hover:bg-stone-50"
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {selectedCategory === "Electronics" || selectedCategory.startsWith("Electronics – ") ? (
        <div className="mt-3 mb-4 rounded-2xl border border-stone-200 bg-white p-3" aria-label="Electronics subcategories">
          <div className="mb-2 text-xs font-extrabold uppercase tracking-wide text-stone-500">Electronics</div>
          <div className="flex gap-2 overflow-x-auto whitespace-nowrap pb-1 scrollbar-thin">
            <button type="button" onClick={() => setSelectedCategory("Electronics")} aria-pressed={selectedCategory === "Electronics"} className={`shrink-0 rounded-full border px-4 py-2 text-xs font-bold transition min-h-[38px] ${selectedCategory === "Electronics" ? "border-ink bg-ink text-white" : "border-stone-300 bg-white text-ink hover:bg-stone-50"}`}>All electronics</button>
            {MARKETPLACE_ELECTRONICS_CATEGORIES.map((category) => (
              <button key={category} type="button" onClick={() => setSelectedCategory(category)} aria-pressed={selectedCategory === category} className={`shrink-0 rounded-full border px-4 py-2 text-xs font-bold transition min-h-[38px] ${selectedCategory === category ? "border-ink bg-ink text-white" : "border-stone-300 bg-white text-ink hover:bg-stone-50"}`}>
                {category.replace("Electronics – ", "")}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-2 pb-4 text-xs text-stone-600">
        <span aria-live="polite">
          Showing <strong>{filtered.length}</strong> {filtered.length === 1 ? "product" : "products"}
          {selectedCategory ? ` in ${selectedCategory}` : ""}
        </span>
        {hasFilters && (
          <button type="button" onClick={clearFilters} className="font-bold text-leaf underline">
            Clear all filters
          </button>
        )}
      </div>

      {filtered.length > 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
          {filtered.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="soft-card p-10 text-center">
          <h2 className="text-xl font-black">No matching products found</h2>
          <p className="text-sm text-stone-600 mt-2">
            Try clearing a filter or searching for a different item.
          </p>
          <button type="button" onClick={clearFilters} className="btn-primary mt-5">
            Reset filters
          </button>
        </div>
      )}
    </div>
  );
}
