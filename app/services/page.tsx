import Link from "next/link";
import { createOptionalClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Book Services | OPENMARKET",
  description: "Discover local beauty, barber, photography, makeup, event and transport services on OPENMARKET.",
};

const categories = ["Nails & Beauty", "Barbers", "Photography", "Makeup Artists", "Party Organizers","Transport & Bolt Drivers"];

function zar(cents: number) {
  return new Intl.NumberFormat("en-ZA", { style: "currency", currency: "ZAR" }).format(cents / 100);
}

export default async function ServicesPage() {
  const db = await createOptionalClient();
  const { data: services } = db
    ? await db.from("services").select("id,title,description,price_cents,duration_minutes,image_urls,service_providers!inner(id,display_name,category,location)").eq("status", "active").order("created_at", { ascending: false }).limit(100)
    : { data: [] as any[] };

  return <main className="container min-h-screen py-8 sm:py-12">
    <div className="rounded-3xl bg-ink text-white p-7 sm:p-10">
      <p className="text-sm font-bold uppercase tracking-[.18em] text-emerald-300">OPENMARKET services</p>
      <h1 className="mt-3 text-3xl sm:text-5xl font-black max-w-3xl">Book a service that feels like you.</h1>
      <p className="mt-4 max-w-2xl text-white/75 leading-7">Find a service provider, explore their work, choose what you want and send your exact requirements before your appointment is confirmed.</p>
    </div>
    <div className="flex flex-wrap gap-2 mt-7">
      {categories.map((category) => <a key={category} href={`#${category.toLowerCase().replaceAll(/[^a-z0-9]+/g,"-")}`} className="rounded-full border border-stone-200 px-4 py-2 text-sm font-bold hover:border-leaf hover:text-leaf">{category}</a>)}
    </div>
    {categories.map((category) => {
      const items = (services ?? []).filter((item: any) => item.service_providers?.category === category);
      return <section id={category.toLowerCase().replaceAll(/[^a-z0-9]+/g,"-")} key={category} className="mt-10 scroll-mt-24">
        <div className="flex items-end justify-between gap-3"><div><p className="eyebrow">Explore providers</p><h2 className="text-2xl font-black mt-1">{category}</h2></div></div>
        {items.length ? <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-5">
          {items.map((item: any) => <article key={item.id} className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
            {item.image_urls?.[0] ? <img src={item.image_urls[0]} alt={item.title} className="w-full aspect-[4/3] object-cover" /> : <div className="aspect-[4/3] bg-stone-100 flex items-center justify-center text-stone-400 font-semibold">Service photos coming soon</div>}
            <div className="p-5"><p className="text-xs uppercase tracking-wide text-leaf font-bold">{item.service_providers?.display_name}</p><h3 className="text-lg font-black mt-1">{item.title}</h3><p className="text-sm text-stone-600 mt-2 line-clamp-3">{item.description}</p><div className="flex justify-between items-center gap-2 mt-5 pt-4 border-t border-stone-100"><div><p className="text-xl font-black">{zar(item.price_cents)}</p>{item.duration_minutes && <p className="text-xs text-stone-500">{item.duration_minutes} minutes</p>}</div><Link href={`/services/${item.id}`} className="btn-leaf px-4 py-2 text-sm">View & book</Link></div>{item.service_providers?.location && <p className="text-xs text-stone-500 mt-3">{item.service_providers.location}</p>}</div>
          </article>)}
        </div> : <p className="mt-4 rounded-2xl bg-stone-50 p-5 text-sm text-stone-500">New {category.toLowerCase()} listings will appear here as providers are onboarded.</p>}
      </section>;
    })}
    <div className="mt-12 rounded-2xl border border-stone-200 p-6"><h2 className="font-black text-xl">Are you a service provider?</h2><p className="text-sm text-stone-600 mt-2">Contact OPENMARKET to discuss your services, photos, availability and pricing. Listings are added by the OPENMARKET team after confirming details with you.</p><a className="inline-block mt-4 font-bold text-leaf" href="mailto:openmarket323@gmail.com?subject=OPENMARKET%20service%20provider">Contact OPENMARKET →</a></div>
  </main>;
}
