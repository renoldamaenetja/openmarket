import Link from "next/link";
import { createOptionalClient } from "@/lib/supabase/server";
import SupplierPricingCalculator from "@/components/SupplierPricingCalculator";
import SupplierApplication from "./SupplierApplication";

export const metadata = {
  title: "Become an OPENMARKET Supplier in South Africa",
  description:
    "Apply to sell products through OPENMARKET. Connect your independent South African business with online shoppers, starting in Limpopo.",
  alternates: { canonical: "/supplier" },
};

export default async function SupplierPage() {
  const db = await createOptionalClient();
  let hasSupplier = false;

  if (db) {
    try {
      const {
        data: { user },
      } = await db.auth.getUser();
      if (user) {
        const { data: supplier } = await db
          .from("suppliers")
          .select("id,status")
          .eq("owner_user_id", user.id)
          .maybeSingle();
        hasSupplier = Boolean(supplier);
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
        <div className="eyebrow">Partner with OPENMARKET</div>
        <h1 className="text-3xl sm:text-4xl font-black mt-2">Bring your products to more customers.</h1>
        <p className="text-stone-600 text-sm sm:text-base leading-7 mt-4">
          OPENMARKET starts by visiting physical shops in Limpopo and helping participating businesses display
          agreed products in one online marketplace. We advertise approved listings and coordinate customer orders.
        </p>

        <div className="soft-card p-6 mt-7">
          <h2 className="font-black text-xl">Supplier onboarding</h2>
          <div className="text-3xl font-black mt-3 text-leaf">R250 once-off</div>
          <p className="text-sm text-stone-600 mt-2">
            The onboarding fee covers setup and uploading all products agreed during onboarding. There is no
            monthly membership fee planned.
          </p>
          <ul className="list-disc pl-5 text-sm text-stone-600 mt-4 space-y-2">
            <li>Business details and contact verification.</li>
            <li>Collection of product photos, descriptions, base prices and availability.</li>
            <li>Upload of the products agreed during onboarding.</li>
            <li>Initial marketplace listing setup.</li>
          </ul>
          <p className="text-xs text-stone-500 mt-4 leading-5">
            The R250 fee is payable before the agreed product-upload work begins, after the application is reviewed
            and the supplier has received and accepted the separate written supplier agreement. This application
            form does not collect payment.
          </p>
        </div>

        <div className="soft-card p-6 mt-5">
          <h2 className="font-black text-xl">Proposed commercial terms</h2>
          <ul className="list-disc pl-5 text-sm text-stone-600 leading-7 mt-3">
            <li>
              8.5% retail markup added to the agreed supplier base price to calculate the customer-facing product
              price.
            </li>
            <li>
              12.5% commission calculated on the agreed supplier base price for qualifying completed sales.
            </li>
            <li>
              Illustration: R200 supplier base price → R217 product price → R25 commission → R175 supplier payout,
              before other agreed adjustments.
            </li>
            <li>Supplier settlement follows the agreed 30-day schedule.</li>
            <li>Customers pay a separate delivery fee where delivery is available; the fee is shown before checkout.</li>
            <li>Suppliers control stock, confirm availability and fulfil orders according to the written arrangement.</li>
          </ul>
          <p className="text-xs text-stone-500 mt-4">
            The markup, commission, payout, delivery responsibilities and settlement terms must be disclosed and
            accepted in a separate supplier agreement. Joining does not guarantee sales.
          </p>
          <Link href="/policies" className="inline-block mt-4 text-leaf font-bold text-sm hover:underline">
            Read marketplace policies →
          </Link>
        </div>

        <SupplierPricingCalculator />

        {hasSupplier ? (
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/supplier/dashboard" className="btn-leaf">
              Open supplier dashboard
            </Link>
            <Link href="/supplier/products" className="btn-secondary">
              Manage products
            </Link>
          </div>
        ) : (
          <SupplierApplication />
        )}
      </div>
    </main>
  );
}
