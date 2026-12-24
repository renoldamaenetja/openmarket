import Link from "next/link";
import { redirect } from "next/navigation";
import { createOptionalClient } from "@/lib/supabase/server";
import type { LastCallSlot } from "@/lib/types";
import LastCallManager from "./LastCallManager";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Manage LASTCALL slots",
};

export default async function SupplierLastCall() {
  const db = await createOptionalClient();
  if (!db) redirect("/login?next=/supplier/lastcall");

  const {
    data: { user },
  } = await db.auth.getUser();
  if (!user) redirect("/login?next=/supplier/lastcall");

  const { data: supplier } = await db
    .from("suppliers")
    .select("id,status")
    .eq("owner_user_id", user.id)
    .maybeSingle();

  if (!supplier) redirect("/supplier");

  const { data: slots } = await db
    .from("lastcall_slots")
    .select("id,service_title,description,starts_at,ends_at,price_cents,capacity,status")
    .eq("supplier_id", supplier.id)
    .order("starts_at", { ascending: true });

  return (
    <main className="container py-8 sm:py-10 min-h-screen">
      <Link href="/supplier/dashboard" className="text-leaf text-sm font-bold hover:underline">
        ← Supplier dashboard
      </Link>
      <p className="eyebrow mt-6">Short-notice appointments</p>
      <h1 className="text-3xl sm:text-4xl font-black mt-1">LASTCALL slots</h1>
      <p className="text-sm text-stone-600 mt-2">
        Publish genuine unused service appointments. Booking payment remains unavailable until the payment provider
        is connected.
      </p>
      <LastCallManager
        enabled={supplier.status === "approved"}
        initial={(slots as LastCallSlot[] | null) ?? []}
      />
    </main>
  );
}
