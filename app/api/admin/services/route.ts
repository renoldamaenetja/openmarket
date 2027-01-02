import {NextResponse} from "next/server";
import {createOptionalClient} from "@/lib/supabase/server";
import {readJsonRecord,readString,isValidHttpUrl} from "@/lib/types";

const categories=["Nails & Beauty","Barbers","Phone Repairs","Photography","Makeup Artists","Party Organizers","Transport & Bolt Drivers"];
export async function PATCH(request:Request){
 const db=await createOptionalClient();if(!db)return NextResponse.json({error:"Database unavailable."},{status:503});
 const {data:{user}}=await db.auth.getUser();if(!user)return NextResponse.json({error:"Unauthorized."},{status:401});
 const {data:staff}=await db.rpc("current_user_is_staff");if(!staff)return NextResponse.json({error:"Admin access required."},{status:403});
 const body=(await readJsonRecord(request)) ?? {};
 if(readString(body,"kind")==="providerStatus"){
  const providerId=readString(body,"providerId"),status=readString(body,"status");
  if(!providerId||!["active","paused","draft"].includes(status))return NextResponse.json({error:"Invalid provider status."},{status:400});
  const {data:provider,error}=await db.from("service_providers").update({status,updated_at:new Date().toISOString()}).eq("id",providerId).select("*").single();
  if(error)return NextResponse.json({error:error.message},{status:400});return NextResponse.json({provider});
 }
 const id=readString(body,"id");const price=Number(body.price);const title=readString(body,"title").trim();
 if(!id||title.length<2||title.length>140||!Number.isFinite(price)||price<=0||price>10000000)return NextResponse.json({error:"Enter a valid service and price."},{status:400});
 const images=readString(body,"images").split(/\\n|,/).map(x=>x.trim()).filter(Boolean);if(images.length>10||images.some(x=>!isValidHttpUrl(x)))return NextResponse.json({error:"Use up to 10 valid photo URLs."},{status:400});
 const status=readString(body,"status");
 if(status && !["active","draft","paused"].includes(status))return NextResponse.json({error:"Invalid listing status."},{status:400});
 if(status==="active"){const {data:listing}=await db.from("services").select("provider_id,service_providers(status)").eq("id",id).single();const p=Array.isArray(listing?.service_providers)?listing?.service_providers[0]:listing?.service_providers;if(p?.status!=="active")return NextResponse.json({error:"Approve the provider before publishing services."},{status:409});}
 const {data,error}=await db.from("services").update({title,description:readString(body,"description")||null,price_cents:Math.round(price*100),image_urls:images,...(status?{status}:{}),updated_at:new Date().toISOString()}).eq("id",id).select("*").single();
 if(error)return NextResponse.json({error:error.message},{status:400});return NextResponse.json({service:data});
}

export async function POST(request:Request){
 const db=await createOptionalClient();if(!db)return NextResponse.json({error:"Database unavailable."},{status:503});
 const {data:{user}}=await db.auth.getUser();if(!user)return NextResponse.json({error:"Unauthorized."},{status:401});
 const {data:staff}=await db.rpc("current_user_is_staff");if(!staff)return NextResponse.json({error:"Admin access required."},{status:403});
 const body=(await readJsonRecord(request)) ?? {};const kind=readString(body,"kind");
 if(kind==="provider"){
  const display_name=readString(body,"displayName").trim();const category=readString(body,"category");if(display_name.length<2||display_name.length>120||!categories.includes(category))return NextResponse.json({error:"Enter a valid provider name and category."},{status:400});
  const {data,error}=await db.from("service_providers").insert({display_name,category,bio:readString(body,"bio")||null,phone:readString(body,"phone")||null,whatsapp:readString(body,"whatsapp")||null,email:readString(body,"email")||null,location:readString(body,"location")||null,status:"draft"}).select("*").single();
  if(error)return NextResponse.json({error:error.message},{status:400});return NextResponse.json({provider:data},{status:201});
 }
 if(kind==="service"){
  const providerId=readString(body,"providerId");const title=readString(body,"title").trim();const description=readString(body,"description");const price=Number(body.price);const duration=Number(body.duration||0);
  if(!providerId||title.length<2||title.length>140||!Number.isFinite(price)||price<=0||price>10000000||!Number.isInteger(duration)||duration<5||duration>1440)return NextResponse.json({error:"Check the provider, service name, price and duration."},{status:400});
  const images=readString(body,"images").split(/\n|,/).map(x=>x.trim()).filter(Boolean);if(images.length>10||images.some(x=>!isValidHttpUrl(x)))return NextResponse.json({error:"Use up to 10 valid http(s) photo URLs."},{status:400});
  let options:any[]=[];try{options=body.options?JSON.parse(String(body.options)):[];}catch{return NextResponse.json({error:"Customer options must be valid JSON."},{status:400});}
  if(!Array.isArray(options)||options.length>20||options.some(x=>!x||typeof x.label!=="string"||!["text","select"].includes(x.type)|| (x.type==="select"&&(!Array.isArray(x.choices)||x.choices.length>30))))return NextResponse.json({error:"Options must be an array of text/select fields with valid choices."},{status:400});
  const {data:provider}=await db.from("service_providers").select("id,category").eq("id",providerId).single();if(!provider)return NextResponse.json({error:"Choose an existing provider."},{status:400});
  if(options.length===0 && provider.category==="Transport & Bolt Drivers"){
   options=[
    {label:"Pickup address / meeting point",type:"text",required:true,placeholder:"Enter the exact pickup location"},
    {label:"Destination address",type:"text",required:true,placeholder:"Enter where you are travelling to"},
    {label:"Number of passengers",type:"select",required:true,choices:["1","2","3","4","5","6","7"]},
    {label:"Trip type",type:"select",required:true,choices:["One-way","Return trip"]},
    {label:"Luggage or other requirements",type:"text",required:false,placeholder:"Describe luggage or other arrangements"}
   ];
  }
  const {data,error}=await db.from("services").insert({provider_id:providerId,title,description:description||null,price_cents:Math.round(price*100),duration_minutes:duration||null,image_urls:images,option_schema:options,status:"draft"}).select("*").single();
  if(error)return NextResponse.json({error:error.message},{status:400});return NextResponse.json({service:data},{status:201});
 }
 return NextResponse.json({error:"Unknown operation."},{status:400});
}
