import Link from "next/link";
import { Tag } from "lucide-react";
import { getActiveUnsoldStock } from "@/lib/supabase/products";
import { formatZar } from "@/lib/pricing";

export const metadata = {
  title: "UNSOLD STOCK Supplier Clearance Deals",
  description:
    "Discover genuine clearance products and confirmed available stock from approved independent suppliers on the OPENMARKET South African marketplace.",
  alternates: { canonical: "/unsold-stock" },
};

export default async function UnsoldStockPage() {
  const offers = await getActiveUnsoldStock();

  return (
    <main className="container py-8 sm:py-12 min-h-screen">
      <Link href="/" className="text-leaf text-sm font-bold hover:underline">
        ← Home
      </Link>
      <p className="eyebrow mt-6">Genuine clearance listings</p>
      <h1 className="text-3xl sm:text-4xl font-black mt-1">UNSOLD STOCK</h1>
      <p className="text-sm sm:text-base text-stone-600 mt-3 max-w-2xl leading-7">
        Discover real clearance offers from approved suppliers. Prices and quantities must reflect
        supplier-confirmed stock; expired listings are not shown.
      </p>

      {offers.length > 0 ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-8">
          {offers.map((item) => (
            <article key={item.id} className="soft-card p-5 flex flex-col">
              <div className="flex items-start justify-between gap-2">
                <h2 className="font-black text-lg text-ink">{item.title}</h2>
                <span className="badge bg-orange-50 text-[#a64f39] border-orange-200 shrink-0">
                  Clearance
                </span>
              </div>
              {item.description && (
                <p className="text-sm text-stone-600 mt-2 leading-6">{item.description}</p>
              )}
              <div className="flex gap-3 items-baseline mt-4">
                <span className="font-black text-2xl text-ink">{formatZar(item.clearance_price_cents)}</span>
                {item.original_price_cents > item.clearance_price_cents && (
                  <span className="text-sm line-through text-stone-500">
                    {formatZar(item.original_price_cents)}
                  </span>
                )}
              </div>
              <p className="text-xs text-stone-600 mt-2">Quantity available: {item.quantity}</p>
              {item.ends_at && (
                <p className="text-xs text-stone-500 mt-1">
                  Offer ends: {new Date(item.ends_at).toLocaleDateString("en-ZA")}
                </p>
              )}
            </article>
          ))}
        </div>
      ) : (
        <div className="soft-card p-8 sm:p-10 mt-8 text-center max-w-2xl">
          <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#f4ece5] text-[#a64f39]">
            <Tag size={22} />
          </div>
          <h2 className="font-black text-xl mt-4">No clearance offers yet</h2>
          <p className="text-sm text-stone-600 mt-2 leading-6">
            Approved suppliers&apos; active clearance listings will appear here once published.
          </p>
          <Link href="/products" className="btn-secondary mt-5">
            Browse regular catalogue
          </Link>
        </div>
      )}
    </main>
  );
}
