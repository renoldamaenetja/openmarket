import Link from "next/link";
import { Calendar, Clock3, Users } from "lucide-react";
import { getActiveLastCallSlots } from "@/lib/supabase/products";
import { formatZar } from "@/lib/pricing";

export const metadata = {
  title: "LASTCALL Local Service Appointments",
  description:
    "Find short-notice appointments and available service slots from participating local businesses in Limpopo and South Africa on OPENMARKET.",
  alternates: { canonical: "/lastcall" },
};

export default async function LastCallPage() {
  const slots = await getActiveLastCallSlots();

  return (
    <main className="container py-8 sm:py-12 min-h-screen">
      <Link href="/" className="text-leaf text-sm font-bold hover:underline">
        ← Home
      </Link>
      <p className="eyebrow mt-6">Short-notice appointments</p>
      <h1 className="text-3xl sm:text-4xl font-black mt-1">LASTCALL</h1>
      <p className="text-sm sm:text-base text-stone-600 mt-3 max-w-2xl leading-7">
        Find available service appointments from participating local businesses. Booking and online payment will
        activate after supplier workflows and payment processing are verified.
      </p>

      {slots.length > 0 ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-8">
          {slots.map((slot) => (
            <article key={slot.id} className="soft-card p-5 flex flex-col">
              <div className="flex items-start justify-between gap-2">
                <h2 className="font-black text-lg text-ink">{slot.service_title}</h2>
                <span className="badge bg-emerald-50 text-emerald-800 border-emerald-200 shrink-0">
                  Available
                </span>
              </div>
              {slot.description && (
                <p className="text-sm text-stone-600 mt-2 leading-6">{slot.description}</p>
              )}
              <div className="mt-4 space-y-1.5 text-xs text-stone-600">
                <p className="flex items-center gap-2">
                  <Calendar size={14} className="text-leaf shrink-0" />
                  {new Date(slot.starts_at).toLocaleString("en-ZA", {
                    dateStyle: "medium",
                    timeStyle: "short",
                  })}
                </p>
                <p className="flex items-center gap-2">
                  <Clock3 size={14} className="text-leaf shrink-0" />
                  Ends{" "}
                  {new Date(slot.ends_at).toLocaleTimeString("en-ZA", {
                    timeStyle: "short",
                  })}
                </p>
                <p className="flex items-center gap-2">
                  <Users size={14} className="text-leaf shrink-0" />
                  Capacity: {slot.capacity}
                </p>
              </div>
              <div className="mt-auto pt-4 flex items-center justify-between gap-3 border-t border-stone-200">
                <span className="font-black text-xl text-ink">{formatZar(slot.price_cents)}</span>
                <span className="text-xs font-semibold text-stone-500">Booking opens soon</span>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="soft-card p-8 sm:p-10 mt-8 text-center max-w-2xl">
          <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#eef4f1] text-leaf">
            <Clock3 size={22} />
          </div>
          <h2 className="font-black text-xl mt-4">No available appointments yet</h2>
          <p className="text-sm text-stone-600 mt-2 leading-6">
            New supplier appointment slots will appear here when participating businesses publish them.
          </p>
          <Link href="/supplier" className="btn-secondary mt-5">
            Are you a local service provider?
          </Link>
        </div>
      )}
    </main>
  );
}
