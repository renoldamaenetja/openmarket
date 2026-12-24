import Link from "next/link";
import { redirect } from "next/navigation";
import { createOptionalClient } from "@/lib/supabase/server";
import AdminProductManager, {
  type AdminManagedProduct,
  type AdminSupplierOption,
} from "./AdminProductManager";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Admin product manager",
};

export default async function AdminProductsPage() {
  const db = await createOptionalClient();
  if (!db) redirect("/login?next=/admin/products");

  const {
    data: { user },
  } = await db.auth.getUser();
  if (!user) redirect("/login?next=/admin/products");

  const { data: staff, error: roleError } = await db.rpc("current_user_is_staff");
  if (roleError || !staff) redirect("/");

  const [productsRes, suppliersRes] = await Promise.all([
    db
      .from("products")
      .select("id,supplier_id,title,description,category,base_price_cents,stock_quantity,status,image_urls,created_at")
      .order("created_at", { ascending: false })
      .limit(200),
    db
      .from("suppliers")
      .select("id,business_name,status")
      .order("business_name", { ascending: true })
      .limit(200),
  ]);

  return (
    <main className="container py-8 sm:py-10 min-h-screen">
      <div className="flex flex-wrap items-center gap-4 text-sm">
        <Link href="/admin" className="text-leaf font-bold hover:underline">
          ← Admin operations
        </Link>
        <Link href="/products" className="text-stone-600 font-semibold hover:text-ink">
          View live storefront →
        </Link>
      </div>
      <p className="eyebrow mt-6">Catalogue administration</p>
      <h1 className="text-3xl sm:text-4xl font-black mt-1">Manage products &amp; photos</h1>
      <p className="text-sm text-stone-600 mt-2 max-w-2xl">
        Add new listings, upload product pictures, update descriptions, pricing and stock quantities, and control
        storefront visibility. All changes are recorded in the audit log.
      </p>

      <AdminProductManager
        initialProducts={(productsRes.data as AdminManagedProduct[] | null) ?? []}
        suppliers={(suppliersRes.data as AdminSupplierOption[] | null) ?? []}
      />
    </main>
  );
}
