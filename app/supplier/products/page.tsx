import Link from "next/link";
import { redirect } from "next/navigation";
import { createOptionalClient } from "@/lib/supabase/server";
import type { SupplierProductRow } from "@/lib/types";
import ProductManager from "./ProductManager";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Supplier products",
};

export default async function SupplierProducts() {
  const db = await createOptionalClient();
  if (!db) redirect("/login?next=/supplier/products");

  const {
    data: { user },
  } = await db.auth.getUser();
  if (!user) redirect("/login?next=/supplier/products");

  const { data: supplier } = await db
    .from("suppliers")
    .select("id,status")
    .eq("owner_user_id", user.id)
    .maybeSingle();

  if (!supplier) redirect("/supplier");

  const { data } = await db
    .from("products")
    .select("id,title,description,category,base_price_cents,stock_quantity,status,image_urls")
    .eq("supplier_id", supplier.id)
    .order("created_at", { ascending: false });

  return (
    <main className="container py-8 sm:py-10 min-h-screen">
      <Link href="/supplier/dashboard" className="text-leaf text-sm font-bold hover:underline">
        ← Supplier dashboard
      </Link>
      <p className="eyebrow mt-6">Catalogue</p>
      <h1 className="text-3xl sm:text-4xl font-black mt-1">Product management</h1>
      <p className="text-sm text-stone-600 mt-2">
        Approved suppliers can submit products for moderation review and update stock or details anytime.
      </p>
      <ProductManager
        enabled={supplier.status === "approved"}
        products={(data as SupplierProductRow[] | null) ?? []}
      />
    </main>
  );
}
