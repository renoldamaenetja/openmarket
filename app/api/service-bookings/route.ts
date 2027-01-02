import { NextResponse } from "next/server";
import { createOptionalClient } from "@/lib/supabase/server";
import { isValidHttpUrl, readJsonRecord, readString } from "@/lib/types";

export async function POST(request: Request) {
  const db=await createOptionalClient();
  if(!db) return NextResponse.json({error:"Booking is temporarily unavailable."},{status:503});
  const {data:{user}}=await db.auth.getUser();
  if(!user) return NextResponse.json({error:"Please sign in before sending a booking request."},{status:401});
  const body=(await readJsonRecord(request)) ?? {};
  const serviceId=readString(body,"serviceId");
  const customerName=readString(body,"customerName");
  const customerEmail=readString(body,"customerEmail").toLowerCase();
  const customerPhone=readString(body,"customerPhone");
  const requestedAt=readString(body,"requestedAt");
  const notes=readString(body,"notes").slice(0,4000);
  const preferences=body.preferences && typeof body.preferences==="object" && !Array.isArray(body.preferences) ? body.preferences : {};
  const images=Array.isArray(body.referenceImageUrls)?body.referenceImageUrls.filter((x):x is string=>typeof x==="string").map(x=>x.trim()).filter(Boolean):[];
  if(!serviceId||customerName.length<2||customerName.length>120||!/^\S+@\S+\.\S+$/.test(customerEmail)||customerPhone.length<7||customerPhone.length>30||!notes||notes.length<5||!Number.isFinite(Date.parse(requestedAt))||Date.parse(requestedAt)<Date.now()) return NextResponse.json({error:"Please complete your contact details, future appointment date/time and service instructions."},{status:400});
  if(images.length>5||images.some(url=>!isValidHttpUrl(url))) return NextResponse.json({error:"Reference photos must be valid http(s) image links (maximum five)."},{status:400});
  const {data:service,error:serviceError}=await db.from("services").select("id,provider_id,price_cents").eq("id",serviceId).eq("status","active").single();
  if(serviceError||!service) return NextResponse.json({error:"This service is no longer available."},{status:404});
  const {data,error}=await db.from("service_bookings").insert({service_id:service.id,provider_id:service.provider_id,customer_user_id:user.id,customer_name:customerName,customer_email:customerEmail,customer_phone:customerPhone,requested_at:requestedAt,customer_notes:notes,preferences,reference_image_urls:images,quoted_price_cents:service.price_cents}).select("id,status").single();
  if(error) { const conflict = /service_bookings_provider_time_no_overlap|exclusion constraint/i.test(error.message ?? ""); return NextResponse.json({error:conflict?"That provider already has a booking request around this time. Please choose another time.":"Could not save your request. Please try again."},{status:conflict?409:400}); }
  return NextResponse.json({booking:data},{status:201});
}
