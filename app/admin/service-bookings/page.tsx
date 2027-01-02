import Link from "next/link";
import {redirect} from "next/navigation";
import {createOptionalClient} from "@/lib/supabase/server";
import AdminServiceBookings from "./AdminServiceBookings";

export const dynamic="force-dynamic";
export const metadata={title:"Service bookings | OPENMARKET Admin"};
export default async function AdminServiceBookingsPage(){
 const db=await createOptionalClient();if(!db)redirect("/login?next=/admin/service-bookings");
 const {data:{user}}=await db.auth.getUser();if(!user)redirect("/login?next=/admin/service-bookings");
 const {data:staff}=await db.rpc("current_user_is_staff");if(!staff)redirect("/");
 const {data,error}=await db.from("service_bookings").select("id,customer_name,customer_email,customer_phone,requested_at,requested_end_at,customer_notes,preferences,reference_image_urls,quoted_price_cents,status,provider_response,created_at,services(title),service_providers(display_name,category,location)").order("created_at",{ascending:false}).limit(300);
 return <main className="container min-h-screen py-8"><Link href="/admin/services" className="text-leaf font-bold text-sm">← Service listings</Link><p className="eyebrow mt-6">Service marketplace</p><h1 className="text-3xl font-black mt-1">Booking requests</h1><p className="text-sm text-stone-600 mt-2">Review customer requirements, contact details and reference images. Accept, decline or request clarification. Active bookings reserve the provider's time.</p>{error?<p className="mt-6 text-sm text-red-700">Could not load bookings: {error.message}</p>:<AdminServiceBookings bookings={(data??[]) as any[]}/>}</main>;
}
