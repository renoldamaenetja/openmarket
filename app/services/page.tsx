import Link from "next/link";
import { createOptionalClient } from "@/lib/supabase/server";
import { Sparkles, Scissors, Camera, Palette, PartyPopper, CarFront, Smartphone, ArrowRight, type LucideIcon } from "lucide-react";
import ProviderApplicationForm from "./ProviderApplicationForm";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Book Services | OPENMARKET",
  description: "Discover local beauty, barber, photography, makeup, event and transport services on OPENMARKET.",
};

const serviceOptions: { title: string; description: string; image: string; Icon: LucideIcon }[] = [
  { title: "Nails & Beauty", description: "Discover nail technicians and beauty professionals for treatments, nail art and personal-care appointments.", image: "https://images.unsplash.com/photo-1604654894610-df63bc536371?w=900&q=85", Icon: Sparkles },
  { title: "Barbers", description: "Find local barbers for fresh cuts, fades, grooming and sharp finishing touches.", image: "https://images.pexels.com/photos/32329615/pexels-photo-32329615.jpeg?cs=srgb&dl=pexels-bulat369-1243575272-32329615.jpg&fm=jpg", Icon: Scissors },
  { title: "Phone Repairs", description: "Find technicians for phone diagnostics, screen and battery replacements, charging-port repairs and other mobile-device fixes.", image: "https://images.unsplash.com/photo-1539331586018-346b53b2aaa4?auto=format&fit=crop&w=900&q=85", Icon: Smartphone },
  { title: "Photography", description: "Book photographers for portraits, celebrations, graduations, events and special moments.", image: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=900&q=85", Icon: Camera },
  { title: "Makeup Artists", description: "Explore makeup professionals for events, celebrations, photoshoots and your next special occasion.", image: "https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?w=900&q=85", Icon: Palette },
  { title: "Party Organizers", description: "Connect with event planners and party teams for décor, coordination and memorable gatherings.", image: "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=900&q=85", Icon: PartyPopper },
  { title: "Transport & Bolt Drivers", description: "Find local transport providers for planned trips, pickups and journeys to your destination.", image: "https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?w=900&q=85", Icon: CarFront },
];
const categories = serviceOptions.map(option => option.title);

function zar(cents: number) {
  return new Intl.NumberFormat("en-ZA", { style: "currency", currency: "ZAR" }).format(cents / 100);
}

export default async function ServicesPage() {
  const db = await createOptionalClient();
  const { data: services } = db
    ? await db.from("services").select("id,title,description,price_cents,duration_minutes,image_urls,service_providers!inner(id,display_name,category,location,image_urls)").eq("status", "active").order("created_at", { ascending: false }).limit(100)
    : { data: [] as any[] };

  return <main className="container min-h-screen py-8 sm:py-12">
    <div className="rounded-3xl bg-ink text-white p-7 sm:p-10">
      <p className="text-sm font-bold uppercase tracking-[.18em] text-emerald-300">OPENMARKET services</p>
      <h1 className="mt-3 text-3xl sm:text-5xl font-black max-w-3xl">Book a service that feels like you.</h1>
      <p className="mt-4 max-w-2xl text-white/75 leading-7">Find a service provider, explore their work, choose what you want and send your exact requirements before your appointment is confirmed.</p>
    </div>
    <section className="mt-9 sm:mt-12">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div><p className="eyebrow">Find the right professional</p><h2 className="mt-1 text-2xl font-black sm:text-3xl">Explore our services</h2></div>
        <a href="#provider-application" className="inline-flex items-center gap-2 rounded-full border border-[#1f6b50] bg-white px-4 py-2.5 text-sm font-bold text-[#18563f] transition hover:bg-[#edf4ef]">Become a service provider <ArrowRight size={15} /></a>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {serviceOptions.map(({ title, description, image, Icon }) => <a key={title} href={`#${title.toLowerCase().replaceAll(/[^a-z0-9]+/g,"-")}`} className="group overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm transition duration-200 hover:-translate-y-1 hover:border-emerald-300 hover:shadow-lg focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-emerald-700">
          <div className="relative aspect-[16/10] overflow-hidden bg-[#edf2ed]">
            <img src={image} alt={title} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
            <div className="absolute left-4 top-4 flex h-11 w-11 items-center justify-center rounded-xl border border-white/70 bg-white/95 text-[#1f6b50] shadow-md"><Icon size={22} strokeWidth={2.2} /></div>
          </div>
          <div className="p-5">
            <div className="flex items-center justify-between gap-3"><h3 className="text-lg font-black text-[#18221f]">{title}</h3><span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#edf4ef] text-[#1f6b50] transition group-hover:bg-[#1f6b50] group-hover:text-white"><ArrowRight size={16} /></span></div>
            <p className="mt-2 text-sm leading-6 text-stone-600">{description}</p>
            <p className="mt-4 text-xs font-extrabold uppercase tracking-wider text-[#1f6b50]">Explore category</p>
          </div>
        </a>)}
      </div>
    </section>
    {categories.map((category) => {
      const items = (services ?? []).filter((item: any) => item.service_providers?.category === category);
      return <section id={category.toLowerCase().replaceAll(/[^a-z0-9]+/g,"-")} key={category} className="mt-10 scroll-mt-24">
        <div className="flex items-end justify-between gap-3"><div><p className="eyebrow">Explore providers</p><h2 className="text-2xl font-black mt-1">{category}</h2></div></div>
        {items.length ? <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-5">
          {items.map((item: any) => <article key={item.id} className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
            {(item.service_providers?.image_urls?.[0]||item.image_urls?.[0]) ? <img src={item.service_providers?.image_urls?.[0]||item.image_urls?.[0]} alt={item.title} className="w-full aspect-[4/3] object-cover" /> : <div className="aspect-[4/3] bg-stone-100 flex items-center justify-center text-stone-400 font-semibold">Service photos coming soon</div>}
            <div className="p-5"><p className="text-xs uppercase tracking-wide text-leaf font-bold">{item.service_providers?.display_name}</p><h3 className="text-lg font-black mt-1">{item.title}</h3><p className="text-sm text-stone-600 mt-2 line-clamp-3">{item.description}</p><div className="flex justify-between items-center gap-2 mt-5 pt-4 border-t border-stone-100"><div><p className="text-xl font-black">{zar(item.price_cents)}</p>{item.duration_minutes && <p className="text-xs text-stone-500">{item.duration_minutes} minutes</p>}</div><Link href={`/services/${item.id}`} className="btn-leaf px-4 py-2 text-sm">View & book</Link></div>{item.service_providers?.location && <p className="text-xs text-stone-500 mt-3">{item.service_providers.location}</p>}</div>
          </article>)}
        </div> : <p className="mt-4 rounded-2xl bg-stone-50 p-5 text-sm text-stone-500">New {category.toLowerCase()} listings will appear here as providers are onboarded.</p>}
      </section>;
    })}
    <ProviderApplicationForm />
  </main>;
}
