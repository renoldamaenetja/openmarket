import Link from "next/link";
import { notFound } from "next/navigation";
import { createOptionalClient } from "@/lib/supabase/server";
import ServiceBookingForm from "./ServiceBookingForm";

export const dynamic = "force-dynamic";

function zar(cents: number) {
  return new Intl.NumberFormat("en-ZA", { style: "currency", currency: "ZAR" }).format(cents / 100);
}

export default async function ServiceDetailPage({ params }: { params: { id: string } }) {
  const db = await createOptionalClient();
  if (!db) return <main className="container py-16"><h1 className="text-2xl font-black">Services are being prepared</h1></main>;
  const { data: service } = await db.from("services").select("id,title,description,price_cents,duration_minutes,image_urls,option_schema,service_providers!inner(id,display_name,category,location)").eq("id", params.id).eq("status","active").maybeSingle();
  if (!service) notFound();
  const provider = Array.isArray(service.service_providers) ? service.service_providers[0] : service.service_providers;
  return <main className="container min-h-screen py-8">
    <Link href="/services" className="text-leaf font-bold text-sm">← All services</Link>
    <div className="grid lg:grid-cols-2 gap-8 mt-6">
      <section><p className="eyebrow">{provider.category} · {provider.display_name}</p><h1 className="text-3xl sm:text-4xl font-black mt-2">{service.title}</h1><p className="text-stone-600 mt-4 leading-7">{service.description}</p><p className="text-2xl font-black mt-5">{zar(service.price_cents)}</p>{service.duration_minutes && <p className="text-sm text-stone-500 mt-1">{service.duration_minutes} minutes</p>}<div className="grid grid-cols-2 gap-3 mt-6">{(service.image_urls ?? []).map((url: string, i: number) => <img key={url+i} src={url} alt={`${service.title} example ${i+1}`} className="w-full aspect-square rounded-xl object-cover" />)}</div><p className="text-sm text-stone-500 mt-4">{provider.location}</p></section>
      <ServiceBookingForm service={{id:service.id,title:service.title,priceCents:service.price_cents,optionSchema:service.option_schema ?? []}} />
    </div>
  </main>;
}
