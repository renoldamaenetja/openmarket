import Link from "next/link";
import { redirect } from "next/navigation";
import { createOptionalClient } from "@/lib/supabase/server";
import type { UnsoldStockOffer } from "@/lib/types";
import UnsoldStockManager from "./UnsoldStockManager";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Manage UNSOLD STOCK",
};

export default async function SupplierUnsoldStockPage() {
  const db = await createOptionalClient();
  if (!db) redirect("/login?next=/supplier/unsold-stock");

  const {
    data: { user },
  } = await db.auth.getUser();
  if (!user) redirect("/login?next=/supplier/unsold-stock");

  const { data: supplier } = await db
    .from("suppliers")
    .select("id,status")
    .eq("owner_user_id", user.id)
    .maybeSingle();

  if (!supplier) redirect("/supplier");

  const { data: offers } = await db
    .from("unsold_stock")
    .select("id,title,description,original_price_cents,clearance_price_cents,quantity,ends_at,status")
    .eq("supplier_id", supplier.id)
    .order("created_at", { ascending: false });

  return (
    <main className="container py-8 sm:py-10 min-h-screen">
      <Link href="/supplier/dashboard" className="text-leaf text-sm font-bold hover:underline">
        ← Supplier dashboard
      </Link>
      <p className="eyebrow mt-6">Clearance inventory</p>
      <h1 className="text-3xl sm:text-4xl font-black mt-1">UNSOLD STOCK</h1>
      <p className="text-sm text-stone-600 mt-2">
        Only genuine available stock and real previous prices may be listed.
      </p>
      <UnsoldStockManager
        enabled={supplier.status === "approved"}
        initial={(offers as UnsoldStockOffer[] | null) ?? []}
      />
    </main>
  );
}
