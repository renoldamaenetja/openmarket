import Link from "next/link";
import { createOptionalClient } from "@/lib/supabase/server";
import SupplierApplication from "./SupplierApplication";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Join the OPENMARKET University Marketplace",
  description:
    "Apply to showcase your university student business on OPENMARKET, a South African marketplace connecting student businesses with customers nationwide.",
  alternates: { canonical: "/supplier" },
};

export default async function SupplierPage() {
  const db = await createOptionalClient();
  let existingSupplierStatus: string | null = null;
  let businessesRemaining = 25;

  if (db) {
    try {
      const { data: remaining } = await db.rpc("openmarket_business_slots_remaining");
      if (typeof remaining === "number") businessesRemaining = remaining;
      const {
        data: { user },
      } = await db.auth.getUser();
      if (user) {
        const { data: supplier } = await db
          .from("suppliers")
          .select("id,status")
          .eq("owner_user_id", user.id)
          .maybeSingle();
        existingSupplierStatus = supplier?.status ?? null;
      }
    } catch {
      // Allow public supplier page to render even if auth lookup fails.
    }
  }

  return (
    <main className="container py-8 sm:py-12 min-h-screen">
      <Link href="/" className="text-leaf text-sm font-bold hover:underline">
        ← Home
      </Link>
      <div className="max-w-3xl mt-6">
        <div className="eyebrow">Student businesses. One marketplace.</div>
        <h1 className="text-3xl sm:text-4xl font-black mt-2">
          Bring your student business to OPENMARKET.
        </h1>
        <div className="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 max-w-xl">
          <div className="text-xs font-extrabold uppercase tracking-[0.14em] text-emerald-800">OPENMARKET launch offer</div>
          <div className="mt-1 text-2xl font-black text-ink">{businessesRemaining} of 25 free business places remaining</div>
          <p className="mt-1 text-sm text-stone-600">There is no joining fee. The number updates as businesses submit applications.</p>
        </div>
        <p className="text-stone-600 text-sm sm:text-base leading-7 mt-4">
          OPENMARKET is a South African marketplace created to help university student businesses
          showcase what they sell and reach customers nationwide. Whether you run a small campus
          business or operate from off-campus, you can apply to join the marketplace.
        </p>

        <div className="soft-card p-6 mt-7">
          <h2 className="font-black text-xl">How the marketplace works</h2>
          <ul className="list-disc pl-5 text-sm text-stone-600 mt-4 space-y-3 leading-6">
            <li>Student businesses apply and their applications are reviewed.</li>
            <li>Suppliers control their own products, product information, prices and stock.</li>
            <li>Suppliers manage and confirm their own delivery arrangements with customers.</li>
            <li>Participation and any commercial terms are subject to a separate agreement.</li>
          </ul>
          <p className="text-sm text-stone-600 mt-4 leading-6">
            No joining, monthly or listing fee is planned. Applying does not guarantee acceptance
            or sales.
          </p>
        </div>

        {existingSupplierStatus === "approved" ? (
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/supplier/dashboard" className="btn-leaf">
              Open supplier dashboard
            </Link>
            <Link href="/supplier/products" className="btn-secondary">
              Manage products
            </Link>
          </div>
        ) : (
          <>
            {existingSupplierStatus === "pending" && <p className="mt-7 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">You already have an application awaiting review. You can update your details and submit again below if something was missing.</p>}
            {existingSupplierStatus === "rejected" && <p className="mt-7 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">Your previous application was not approved. You may update your details and submit a new application below.</p>}
            <SupplierApplication />
          </>
        )}
      </div>
    </main>
  );
}
