import {NextResponse} from "next/server";
import {createOptionalClient} from "@/lib/supabase/server";
import {readJsonRecord,readString} from "@/lib/types";
const categories=["Nails & Beauty","Barbers","Phone Repairs","Photography","Makeup Artists","Party Organizers","Transport & Bolt Drivers"];
export async function POST(request:Request){
 const db=await createOptionalClient();if(!db)return NextResponse.json({error:"Applications are temporarily unavailable."},{status:503});
 const b=(await readJsonRecord(request))??{};
 const name=readString(b,"name").trim(),business=readString(b,"business").trim(),category=readString(b,"category"),location=readString(b,"location").trim(),channel=readString(b,"channel"),phone=readString(b,"phone").trim(),whatsapp=readString(b,"whatsapp").trim(),email=readString(b,"email").trim().toLowerCase(),description=readString(b,"description").trim(),vehicleRegistration=readString(b,"vehicleRegistration").trim().toUpperCase(),vehicleType=readString(b,"vehicleType").trim(),vehicleColor=readString(b,"vehicleColor").trim(),vehicleSpecs=readString(b,"vehicleSpecs").trim();
 const services=Array.isArray(b.services)?b.services.filter((x:any)=>x&&typeof x.name==="string"&&x.name.trim()).slice(0,30).map((x:any)=>({name:String(x.name).trim().slice(0,140),details:String(x.details??"").slice(0,2000),price:String(x.price??"").slice(0,80)})):[];
 const priceList=Array.isArray(b.priceList)?b.priceList.filter((x:any)=>x&&typeof x.service==="string").slice(0,30):[];
 if(name.length<2||name.length>120||!categories.includes(category)||(category==="Transport & Bolt Drivers"&&(!vehicleRegistration||!vehicleType||!vehicleColor))||vehicleRegistration.length>30||vehicleType.length>100||vehicleColor.length>60||vehicleSpecs.length>500||location.length<2||location.length>180||!["WhatsApp","Phone call","Email","SMS"].includes(channel)||(!phone&&!whatsapp&&!email)||email&&!/^\S+@\S+\.\S+$/.test(email)||phone.length>30||whatsapp.length>30||services.length===0)return NextResponse.json({error:"Please provide your name, category, location, preferred contact details and at least one service."},{status:400});
 const {data,error}=await db.from("service_provider_applications").insert({applicant_name:name,business_name:business||null,category,services,description:description||null,location,preferred_contact_channel:channel,phone:phone||null,whatsapp:whatsapp||null,email:email||null,price_list:priceList,vehicle_registration:category==="Transport & Bolt Drivers"?vehicleRegistration:null,vehicle_type:category==="Transport & Bolt Drivers"?vehicleType:null,vehicle_color:category==="Transport & Bolt Drivers"?vehicleColor:null,vehicle_specs:category==="Transport & Bolt Drivers"?(vehicleSpecs||null):null,status:"pending"}).select("id").single();
 if(error)return NextResponse.json({error:"We could not save your application. Please try again."},{status:400});
 return NextResponse.json({applicationId:data.id,status:"pending"},{status:201});
}
