import Link from "next/link";
import { getOpenCustomerRequests } from "@/lib/supabase/products";
import { formatZar } from "@/lib/pricing";
import RequestForm from "./RequestForm";

export const metadata = {
  title: "Customer requests",
  description: "Describe a product you need and let matching local suppliers respond with offers.",
};

export default async function RequestsPage() {
  const openRequests = await getOpenCustomerRequests();

  return (
    <main className="container py-8 sm:py-12 min-h-screen">
      <Link href="/" className="text-leaf text-sm font-bold hover:underline">
        ← Home
      </Link>
      <div className="eyebrow mt-6">Tell us what you&apos;re looking for</div>
      <h1 className="text-3xl sm:text-4xl font-black mt-1">Customer requests</h1>
      <p className="text-sm sm:text-base text-stone-600 mt-3 max-w-2xl leading-7">
        Describe the product you need, your budget and your general area. Matching suppliers can send offers from
        their supplier dashboard. Your street address is never shared with suppliers browsing requests.
      </p>

      <div className="grid lg:grid-cols-[1.05fr_.95fr] gap-8 items-start">
        <RequestForm />

        <section className="mt-6">
          <h2 className="font-black text-xl">Open requests</h2>
          <p className="text-xs text-stone-500 mt-1">
            Approved suppliers can respond to eligible open requests inside the{" "}
            <Link href="/supplier/dashboard" className="text-leaf font-bold underline">
              supplier dashboard
            </Link>
            .
          </p>

          {openRequests.length > 0 ? (
            <div className="grid gap-3 mt-4">
              {openRequests.map((req) => (
                <article key={req.id} className="soft-card p-5">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-leaf">
                      {req.category}
                    </span>
                    {req.budget_cents !== null && (
                      <span className="badge bg-stone-100 text-ink border-stone-200">
                        Up to {formatZar(req.budget_cents)}
                      </span>
                    )}
                  </div>
                  <h3 className="font-bold text-base mt-1">{req.title}</h3>
                  <p className="text-sm text-stone-600 mt-1.5 leading-6">{req.description}</p>
                  <p className="text-xs text-stone-500 mt-3">
                    {[req.town, req.province].filter(Boolean).join(", ") || "Area not specified"} ·{" "}
                    {new Date(req.created_at).toLocaleDateString("en-ZA")}
                  </p>
                </article>
              ))}
            </div>
          ) : (
            <div className="soft-card p-6 mt-4 text-sm text-stone-600">
              No open customer requests are visible right now. Submit a request using the form to get started.
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
