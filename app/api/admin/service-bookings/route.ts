import {NextResponse} from "next/server";
import {createOptionalClient} from "@/lib/supabase/server";
import {readJsonRecord,readString} from "@/lib/types";

const allowed = ["requested","accepted","declined","needs_clarification","cancelled","completed"];
export async function PATCH(request:Request){
  const db=await createOptionalClient();
  if(!db)return NextResponse.json({error:"Database unavailable."},{status:503});
  const {data:{user}}=await db.auth.getUser();
  if(!user)return NextResponse.json({error:"Unauthorized."},{status:401});
  const {data:staff}=await db.rpc("current_user_is_staff");
  if(!staff)return NextResponse.json({error:"Admin access required."},{status:403});
  const body=(await readJsonRecord(request))??{};
  const id=readString(body,"id");
  const status=readString(body,"status");
  const response=readString(body,"response").slice(0,2000);
  if(!id||!allowed.includes(status))return NextResponse.json({error:"Choose a valid booking status."},{status:400});
  const {data,error}=await db.from("service_bookings").update({status,provider_response:response||null,updated_at:new Date().toISOString()}).eq("id",id).select("id,status,provider_response").single();
  if(error){
    const conflict=/service_bookings_provider_time_no_overlap|exclusion constraint/i.test(error.message??"");
    return NextResponse.json({error:conflict?"That time conflicts with another active booking for this provider.":error.message},{status:conflict?409:400});
  }
  return NextResponse.json({booking:data});
}
