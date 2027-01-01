import Link from "next/link";
import {
  ArrowRight,
  Clock3,
  Search,
  ShieldCheck,
  Store,
  Tag,
  Truck,
  type LucideIcon,
} from "lucide-react";
import { categories, products } from "@/lib/demo-data";
import { getActiveProducts } from "@/lib/supabase/products";
import ProductCard from "@/components/ProductCard";
import { createOptionalClient } from "@/lib/supabase/server";

const categoryFallbackImages: Record<string, string> = {
  "Beauty & skincare": "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=700&q=80",
  "Clothing and Footwear": "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=700&q=80",
  "Clothing and Footwear – Sneakers": "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=700&q=80",
  "Artificial flowers": "https://images.unsplash.com/photo-1490750967868-88aa4486c946?w=700&q=80",
  "Bags & accessories": "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=700&q=80",
  Perfumes: "https://images.unsplash.com/photo-1594035910387-fea47794261f?w=700&q=80",
  "Home décor": "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=700&q=80",
  Electronics: "https://images.unsplash.com/photo-1498049794561-7780e7231661?w=700&q=80",
  "Hair & beauty tools": "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=700&q=80",
  "Gifts & occasions": "https://images.unsplash.com/photo-1549465220-1a8b9238cd48?w=700&q=80",
};

interface HowItWorksStep {
  title: string;
  description: string;
  Icon: LucideIcon;
}

const HOW_IT_WORKS: HowItWorksStep[] = [
  {
    title: "Discover",
    description: "Browse verified, non-food durable products from independent local shops in one place.",
    Icon: Search,
  },
  {
    title: "Order with clarity",
    description: "See the exact product price and check delivery availability and fee for your area before paying.",
    Icon: ShieldCheck,
  },
  {
    title: "Fulfilled by supplier",
    description: "OPENMARKET coordinates fulfilment and supports returns through our official WhatsApp care channel.",
    Icon: Truck,
  },
];

export default async function HomePage() {
  const liveProducts = await getActiveProducts();
  const availableProducts = liveProducts.length > 0 ? liveProducts : products;
  // Show no more than one product from each supplier in the homepage showcase.
  const featuredProducts = availableProducts.filter((product, index, all) => {
    const supplierKey = product.supplierId || product.supplier.trim().toLowerCase();
    return all.findIndex((candidate) =>
      (candidate.supplierId || candidate.supplier.trim().toLowerCase()) === supplierKey
    ) === index;
  });
  const departmentCategories = [
    "Clothing and Footwear – Sneakers",
    "Electronics",
    "Clothing and Footwear – Graduation regalia",
  ];
  const departmentImage = (category: string) => {
    const matchingProduct = featuredProducts.find((product) =>
      category === "Clothing and Footwear"
        ? product.category.startsWith("Clothing and Footwear – ")
        : product.category === category
    );
    return matchingProduct?.image || categoryFallbackImages[category] || categoryFallbackImages["Home décor"];
  };
  const db = await createOptionalClient();
  let businessesRemaining = 25;
  if (db) {
    const { data } = await db.rpc("openmarket_business_slots_remaining");
    if (typeof data === "number") businessesRemaining = data;
  }

  return (
    <main>
      <section className="container pt-6 pb-10 sm:pt-8 sm:pb-12">
        <div className="rounded-[24px] sm:rounded-[28px] overflow-hidden bg-[#e9eee7] border border-stone-200/80 grid md:grid-cols-[1.08fr_.92fr] min-h-[380px]">
          <div className="p-6 sm:p-10 md:p-14 flex flex-col justify-center">
            <div className="eyebrow mb-3">Local-first South African marketplace</div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black leading-[1.03] tracking-tight max-w-xl">
              Find something <span className="text-leaf">wonderful.</span>
            </h1>
            <p className="text-stone-600 mt-4 max-w-md text-sm sm:text-base leading-7">
              From skincare and artificial blooms to fashion, home décor and gadgets — discover everyday products
              from independent businesses, starting in Limpopo.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/products" className="btn-primary px-6">
                Explore products <ArrowRight size={16} />
              </Link>
              <Link href="/supplier" className="btn-secondary px-6">
                Become a supplier
              </Link>
            </div>
            <div className="mt-6 rounded-2xl border border-emerald-200 bg-white/85 p-4 max-w-md">\n              <div className="text-xs font-extrabold uppercase tracking-[0.14em] text-leaf">OPENMARKET launch offer</div>\n              <div className="mt-1 text-2xl font-black">{businessesRemaining} of 25 free business places remaining</div>\n              <p className="mt-1 text-xs text-stone-600">Join OPENMARKET at no joining fee. The counter updates as business applications are submitted.</p>\n            </div>\n            <div className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-xs font-medium text-stone-600">
              <span className="inline-flex gap-1.5 items-center">
                <ShieldCheck size={15} className="text-leaf" /> Protected checkout architecture
              </span>
              <span className="inline-flex gap-1.5 items-center">
                <Truck size={15} className="text-leaf" /> Area-based delivery quotes
              </span>
              <span className="inline-flex gap-1.5 items-center">
                <Store size={15} className="text-leaf" /> R250 once-off supplier onboarding
              </span>
            </div>
          </div>
          <div
            className="min-h-[240px] md:min-h-full image-cover relative"
            style={{
              backgroundImage:
                "url('https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=1200&q=85')",
            }}
          >
            <div className="absolute bottom-5 left-5 right-5 sm:right-auto bg-white/92 backdrop-blur rounded-2xl p-4 shadow-soft max-w-[240px]">
              <div className="eyebrow">One connection</div>
              <div className="font-black text-lg mt-0.5">What you need.</div>
              <div className="text-xs text-stone-600 mt-1">Independent shops brought together cleanly.</div>
            </div>
          </div>
        </div>
      </section>

      <section className="container py-6">
        <div className="flex items-end justify-between gap-4 mb-5">
          <div>
            <div className="eyebrow">Selected for discovery</div>
            <h2 className="text-2xl sm:text-3xl font-black mt-1">Popular finds</h2>
          </div>
          <Link href="/products" className="text-leaf font-bold text-sm inline-flex items-center gap-1 whitespace-nowrap">
            View all <ArrowRight size={15} />
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
          {featuredProducts.slice(0, 8).map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
        {liveProducts.length === 0 && (
          <p className="text-xs text-stone-500 mt-3">
            Showing sample products until approved supplier listings are added to the live catalogue.
          </p>
        )}
      </section>

      <section id="departments" className="container py-10">
        <div className="flex items-end justify-between gap-4 mb-5">
          <div>
            <div className="eyebrow">Browse the marketplace</div>
            <h2 className="text-2xl sm:text-3xl font-black mt-1">Shop by department</h2>
          </div>
          <Link href="/products" className="text-leaf font-bold text-sm inline-flex items-center gap-1 whitespace-nowrap">
            All departments <ArrowRight size={15} />
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
          {departmentCategories.slice(0, 8).map((category) => (
            <Link
              key={category}
              href={`/products?category=${encodeURIComponent(category)}`}
              className="group soft-card overflow-hidden"
            >
              <div
                className="h-28 sm:h-36 image-cover group-hover:scale-[1.03] transition-transform duration-300"
                style={{
                  backgroundImage: `url('${departmentImage(category)}')`,
                }}
              />
              <div className="p-3 font-bold text-xs sm:text-sm flex justify-between items-center gap-2">
                <span className="truncate">{category === "Clothing and Footwear – Sneakers" ? "Sneaker Hub" : category === "Clothing and Footwear – Graduation regalia" ? "Graduation Regalia" : category}</span>
                <ArrowRight size={14} className="text-leaf shrink-0" />
              </div>
            </Link>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {departmentCategories.slice(8).map((category) => (
            <Link
              key={category}
              href={`/products?category=${encodeURIComponent(category)}`}
              className="rounded-full border border-stone-300 bg-white px-4 py-2 text-xs font-bold text-ink hover:border-leaf hover:text-leaf transition"
            >
              {category}
            </Link>
          ))}
        </div>
      </section>

      <section id="deals" className="container py-6">
        <div className="grid md:grid-cols-2 gap-4">
          <Link
            href="/lastcall"
            className="soft-card p-6 sm:p-8 flex flex-col justify-between bg-[#eef4f1] border-emerald-200/70 hover:border-leaf transition"
          >
            <div>
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white text-leaf shadow-sm">
                <Clock3 size={20} />
              </div>
              <div className="eyebrow mt-4">Short-notice services</div>
              <h2 className="text-2xl font-black mt-1">LASTCALL</h2>
              <p className="text-sm text-stone-600 mt-2 leading-6">
                Discover open appointment slots published by participating local service providers.
              </p>
            </div>
            <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-leaf">
              Browse appointments <ArrowRight size={15} />
            </span>
          </Link>

          <Link
            href="/unsold-stock"
            className="soft-card p-6 sm:p-8 flex flex-col justify-between bg-[#f4ece5] border-orange-200/70 hover:border-coral transition"
          >
            <div>
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#a64f39] shadow-sm">
                <Tag size={20} />
              </div>
              <div className="eyebrow text-[#a64f39] mt-4">Verified clearance</div>
              <h2 className="text-2xl font-black mt-1">UNSOLD STOCK</h2>
              <p className="text-sm text-stone-600 mt-2 leading-6">
                Explore genuine clearance quantities from approved suppliers — no fake countdowns or inflated prices.
              </p>
            </div>
            <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-[#a64f39]">
              Explore clearance <ArrowRight size={15} />
            </span>
          </Link>
        </div>
      </section>

      <section id="how" className="container py-12">
        <div className="text-center max-w-xl mx-auto">
          <div className="eyebrow">Simple shopping</div>
          <h2 className="text-2xl sm:text-3xl font-black mt-2">
            What you need. What businesses have. One connection.
          </h2>
        </div>
        <div className="grid md:grid-cols-3 gap-4 mt-8">
          {HOW_IT_WORKS.map(({ title, description, Icon }) => (
            <div className="soft-card p-6" key={title}>
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#eef4f1] text-leaf">
                <Icon size={22} />
              </div>
              <h3 className="font-black text-lg mt-4">{title}</h3>
              <p className="text-sm text-stone-600 mt-2 leading-6">{description}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container pb-6">
        <div className="rounded-3xl bg-ink text-white p-7 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="max-w-xl">
            <div className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#88c9b0]">
              Can&apos;t find what you need?
            </div>
            <h2 className="text-2xl sm:text-3xl font-black mt-2">Post a customer request</h2>
            <p className="text-stone-300 text-sm mt-2 leading-6">
              Tell matching suppliers what you&apos;re looking for, your budget and general town. Your street address
              is never shared publicly.
            </p>
          </div>
          <Link href="/requests" className="btn-leaf whitespace-nowrap px-6">
            Submit a request <ArrowRight size={16} />
          </Link>
        </div>
      </section>
    </main>
  );
}
