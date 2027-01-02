import Link from "next/link";
import { redirect } from "next/navigation";
import { createOptionalClient } from "@/lib/supabase/server";
import AdminServicesManager from "./AdminServicesManager";
import ProviderApplications from "./ProviderApplications";

export const dynamic="force-dynamic";
export const metadata={title:"Manage services | OPENMARKET Admin"};

export default async function AdminServicesPage(){
 const db=await createOptionalClient();if(!db)redirect("/login?next=/admin/services");
 const {data:{user}}=await db.auth.getUser();if(!user)redirect("/login?next=/admin/services");
 const {data:staff}=await db.rpc("current_user_is_staff");if(!staff)redirect("/");
 const [{data:providers},{data:services},{data:applications}]=await Promise.all([
  db.from("service_providers").select("id,display_name,category,bio,phone,whatsapp,email,location,status").order("created_at",{ascending:false}),
  db.from("services").select("id,provider_id,title,description,price_cents,duration_minutes,image_urls,option_schema,status").order("created_at",{ascending:false}),
  db.from("service_provider_applications").select("*").order("created_at",{ascending:false}).limit(100)
 ]);
 return <main className="container min-h-screen py-8"><div className="flex flex-wrap gap-4"><Link href="/admin" className="text-leaf font-bold text-sm">← Admin operations</Link><Link href="/admin/service-bookings" className="text-leaf font-bold text-sm">Review booking requests →</Link></div><p className="eyebrow mt-6">Service marketplace</p><h1 className="text-3xl sm:text-4xl font-black mt-1">Manage providers, services & pricing</h1><p className="text-sm text-stone-600 mt-2 max-w-3xl">Add providers after speaking with them, agree their service details and prices, then publish the listing. Prices are entered in rand. Booking deposits and payments remain disabled until separately configured.</p><ProviderApplications initial={applications??[]}/><AdminServicesManager providers={providers??[]} services={services??[]}/></main>;
}
