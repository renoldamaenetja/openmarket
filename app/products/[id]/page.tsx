import Link from "next/link";
import { notFound } from "next/navigation";
import { ShieldCheck, Star, Truck } from "lucide-react";
import { marketPriceCents, products as demoProducts } from "@/lib/demo-data";
import { formatZar } from "@/lib/pricing";
import {
  getActiveProductById,
  getActiveProducts,
  getPublishedProductReviews,
} from "@/lib/supabase/products";
import AddToCartButton from "@/components/AddToCartButton";
import ProductCard from "@/components/ProductCard";
import ProductGallery from "@/components/ProductGallery";
import ProductReviewForm from "@/components/ProductReviewForm";

export default async function ProductDetail({ params }: { params: { id: string } }) {
  const live = await getActiveProductById(params.id);
  const product = live || demoProducts.find((item) => item.id === params.id);
  if (!product) return notFound();

  const priceCents = marketPriceCents(product.supplierPrice);
  const reviews = live ? await getPublishedProductReviews(product.id) : [];
  const allLive = live ? await getActiveProducts() : [];
  const pool = allLive.length > 0 ? allLive : demoProducts;
  const related = pool
    .filter((item) => item.id !== product.id && item.category === product.category)
    .slice(0, 4);
  const fallbackRelated =
    related.length > 0 ? related : pool.filter((item) => item.id !== product.id).slice(0, 4);

  return (
    <main className="container py-8 sm:py-10 min-h-screen">
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-sm text-stone-500">
        <Link href="/" className="hover:text-leaf">
          Home
        </Link>
        <span aria-hidden="true">/</span>
        <Link href="/products" className="hover:text-leaf">
          Products
        </Link>
        <span aria-hidden="true">/</span>
        <Link
          href={`/products?category=${encodeURIComponent(product.category)}`}
          className="hover:text-leaf truncate max-w-[180px]"
        >
          {product.category}
        </Link>
      </nav>

      <div className="grid md:grid-cols-2 gap-8 lg:gap-12 mt-6">
        <ProductGallery
          images={product.images && product.images.length > 0 ? product.images : [product.image]}
          title={product.title}
          isDemo={Boolean(product.isDemo)}
        />

        <div className="flex flex-col justify-start py-1">
          <div className="eyebrow">{product.category}</div>
          <h1 className="text-3xl sm:text-4xl font-black mt-2 tracking-tight">{product.title}</h1>
          <div className="text-3xl font-black text-ink mt-4">{formatZar(priceCents)}</div>
          <p className="text-xs text-stone-500 mt-1">
            Delivery is charged separately and confirmed by area before payment.
          </p>

          <p className="text-stone-700 mt-5 leading-7 text-sm sm:text-base">{product.description}</p>

          <div className="mt-6 grid gap-2 text-sm border-y border-stone-200 py-4">
            <div className="flex justify-between gap-2">
              <span className="text-stone-500">Supplier</span>
              <strong className="text-ink">{product.supplier}</strong>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-stone-500">Availability</span>
              <strong className={product.stock > 0 ? "text-emerald-800" : "text-red-700"}>
                {product.stock > 0 ? `${product.stock} available` : "Out of stock"}
              </strong>
            </div>
          </div>

          <AddToCartButton
            productId={product.id}
            title={product.title}
            category={product.category}
            supplierName={product.supplier}
            image={product.image}
            unitPriceCents={priceCents}
            maxStock={product.stock}
            isDemo={Boolean(!live)}
          />

          <div className="mt-6 grid gap-2.5 text-xs text-stone-600">
            <div className="flex items-start gap-2">
              <ShieldCheck size={16} className="text-leaf shrink-0 mt-0.5" />
              <span>
                {live
                  ? "Live catalogue listing. Online payment processing remains disabled until provider integration is verified."
                  : "Sample product page — checkout payment capture is not connected yet."}
              </span>
            </div>
            <div className="flex items-start gap-2">
              <Truck size={16} className="text-leaf shrink-0 mt-0.5" />
              <span>
                Check delivery fees for your town on the{" "}
                <Link href="/cart" className="font-bold text-leaf underline">
                  cart page
                </Link>{" "}
                or during checkout review.
              </span>
            </div>
          </div>
        </div>
      </div>

      <section className="mt-14 pt-10 border-t border-stone-200 grid lg:grid-cols-[1.2fr_.8fr] gap-8">
        <div>
          <div className="eyebrow">Verified feedback</div>
          <h2 className="text-2xl font-black mt-1">Customer reviews</h2>
          {reviews.length > 0 ? (
            <div className="grid gap-3 mt-5">
              {reviews.map((review) => (
                <article key={review.id} className="soft-card p-5">
                  <div className="flex items-center gap-1 text-amber-500" aria-label={`${review.rating} out of 5 stars`}>
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        size={15}
                        fill={i < review.rating ? "currentColor" : "none"}
                        className={i < review.rating ? "text-amber-500" : "text-stone-300"}
                      />
                    ))}
                  </div>
                  {review.review_text && <p className="text-sm text-stone-700 mt-2 leading-6">{review.review_text}</p>}
                  <p className="text-xs text-stone-400 mt-2">
                    {new Date(review.created_at).toLocaleDateString("en-ZA")}
                  </p>
                </article>
              ))}
            </div>
          ) : (
            <p className="text-sm text-stone-500 mt-4">No published reviews yet for this product.</p>
          )}
        </div>
        <div>
          <ProductReviewForm productId={product.id} isLiveProduct={Boolean(live)} />
        </div>
      </section>

      {fallbackRelated.length > 0 && (
        <section className="mt-14 pt-10 border-t border-stone-200">
          <div className="flex items-end justify-between gap-4 mb-5">
            <h2 className="text-2xl font-black">You might also like</h2>
            <Link href="/products" className="text-sm font-bold text-leaf">
              Shop all →
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
            {fallbackRelated.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
