import {NextResponse} from "next/server";
import {createOptionalClient} from "@/lib/supabase/server";
import {readJsonRecord,readString,isValidHttpUrl} from "@/lib/types";
export async function PATCH(request:Request){
 const db=await createOptionalClient();if(!db)return NextResponse.json({error:"Database unavailable."},{status:503});
 const {data:{user}}=await db.auth.getUser();if(!user)return NextResponse.json({error:"Unauthorized."},{status:401});
 const {data:staff}=await db.rpc("current_user_is_staff");if(!staff)return NextResponse.json({error:"Admin access required."},{status:403});
 const b=(await readJsonRecord(request))??{};const id=readString(b,"id"),status=readString(b,"status"),photoUrl=readString(b,"photoUrl").trim();
 if(!id||!["approved","rejected"].includes(status)||photoUrl&&!isValidHttpUrl(photoUrl))return NextResponse.json({error:"Invalid application decision."},{status:400});
 const {data:app,error}=await db.from("service_provider_applications").select("*").eq("id",id).single();
 if(error||!app)return NextResponse.json({error:"Application not found."},{status:404});
 if(app.status!=="pending")return NextResponse.json({error:"This application has already been reviewed."},{status:409});
 let providerId:string|null=null;
 if(status==="approved"){
  const {data:provider,error:createError}=await db.from("service_providers").insert({display_name:app.business_name||app.applicant_name,category:app.category,bio:app.description,phone:app.phone,whatsapp:app.whatsapp,email:app.email,location:app.location,vehicle_registration:app.vehicle_registration,vehicle_type:app.vehicle_type,vehicle_color:app.vehicle_color,vehicle_specs:app.vehicle_specs,image_urls:photoUrl?[photoUrl]:[],status:"active"}).select("id").single();
  if(createError||!provider)return NextResponse.json({error:"Could not create the approved provider record."},{status:400});
  providerId=provider.id;
 }
 const {data:updated,error:updateError}=await db.from("service_provider_applications").update({status,created_provider_id:providerId,reviewed_at:new Date().toISOString(),reviewed_by:user.id,updated_at:new Date().toISOString()}).eq("id",id).eq("status","pending").select("id,status,created_provider_id,reviewed_at").single();
 if(updateError||!updated)return NextResponse.json({error:"Could not record the application decision."},{status:400});
 return NextResponse.json({application:updated});
}
