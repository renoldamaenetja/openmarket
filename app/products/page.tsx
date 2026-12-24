import Link from "next/link";
import { categories, products as demoProducts } from "@/lib/demo-data";
import { getActiveProducts } from "@/lib/supabase/products";
import ProductCatalogClient from "@/components/ProductCatalogClient";

export const metadata = {
  title: "Shop Products from South African Businesses",
  description:
    "Browse fashion, beauty, skincare, accessories, electronics and home décor from independent South African suppliers. Discover local products on OPENMARKET.",
  alternates: { canonical: "/products" },
};

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: { category?: string; deals?: string; q?: string };
}) {
  const liveProducts = await getActiveProducts();
  const isLiveCatalogue = liveProducts.length > 0;
  const catalogue = isLiveCatalogue ? liveProducts : demoProducts;

  return (
    <main className="container py-8 sm:py-10 min-h-screen">
      <Link href="/" className="text-leaf text-sm font-bold hover:underline">
        ← Home
      </Link>
      <div className="eyebrow mt-6">Explore OPENMARKET</div>
      <h1 className="text-3xl sm:text-4xl font-black mt-1">Shop products</h1>
      <p className="text-sm text-stone-600 mt-2 max-w-2xl">
        {isLiveCatalogue
          ? "Approved products listed by participating suppliers. Prices reflect the OPENMARKET customer price."
          : "Sample catalogue — live supplier listings will appear here as soon as they are approved."}
      </p>

      <ProductCatalogClient
        products={catalogue}
        categories={categories}
        initialCategory={searchParams.category || ""}
        initialQuery={searchParams.q || ""}
        initialDealsOnly={searchParams.deals === "true"}
        isLiveCatalogue={isLiveCatalogue}
      />
    </main>
  );
}
