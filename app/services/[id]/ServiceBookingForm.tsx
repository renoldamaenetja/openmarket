"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

type Option = { label?: string; type?: string; required?: boolean; choices?: string[]; placeholder?: string };
export default function ServiceBookingForm({service}:{service:{id:string;title:string;priceCents:number;optionSchema:Option[]}}) {
  const router=useRouter();
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState("");
  const [notes,setNotes]=useState("");
  const [preferences,setPreferences]=useState<Record<string,string>>({});
  const [date,setDate]=useState("");
  const [time,setTime]=useState("");
  const [name,setName]=useState("");
  const [email,setEmail]=useState("");
  const [phone,setPhone]=useState("");
  const [photos,setPhotos]=useState("");
  async function submit(e:React.FormEvent<HTMLFormElement>){
    e.preventDefault();setBusy(true);setMessage("");
    const urls=photos.split(/\n|,/).map(x=>x.trim()).filter(Boolean);
    if(urls.length>5){setMessage("Please add no more than five reference-photo links.");setBusy(false);return;}
    const requestedAt=new Date(`${date}T${time}:00`).toISOString();
    const res=await fetch("/api/service-bookings",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({serviceId:service.id,customerName:name,customerEmail:email,customerPhone:phone,requestedAt,notes,preferences,referenceImageUrls:urls})});
    const data=await res.json().catch(()=>({}));
    setBusy(false);
    if(!res.ok){setMessage(data.error ?? "Could not send your booking request.");return;}
    setMessage("Your request has been sent. The provider must review it before the appointment is confirmed.");
    router.refresh();
  }
  const minDate=new Date(Date.now()+60_000).toISOString().slice(0,16);
  return <form onSubmit={submit} className="rounded-2xl border border-stone-200 bg-white p-5 sm:p-6 shadow-sm">
    <p className="eyebrow">Personalised booking request</p><h2 className="text-xl font-black mt-1">Tell the provider what you need</h2><p className="text-sm text-stone-600 mt-2">Your request is not a confirmed appointment. The provider will review your details first. You must be signed in to send a request.</p><p className="text-sm mt-2"><Link className="font-bold text-leaf underline" href={`/login?next=${encodeURIComponent(`/services/${service.id}`)}`}>Sign in / create an account</Link> before booking.</p>
    <div className="grid sm:grid-cols-2 gap-3 mt-5"><label className="text-sm font-semibold">Your name<input required value={name} onChange={e=>setName(e.target.value)} className="field mt-1 w-full" /></label><label className="text-sm font-semibold">Phone / WhatsApp<input required value={phone} onChange={e=>setPhone(e.target.value)} className="field mt-1 w-full" /></label><label className="text-sm font-semibold sm:col-span-2">Email<input required type="email" value={email} onChange={e=>setEmail(e.target.value)} className="field mt-1 w-full" /></label><label className="text-sm font-semibold">Preferred date<input required type="date" min={minDate.slice(0,10)} value={date} onChange={e=>setDate(e.target.value)} className="field mt-1 w-full" /></label><label className="text-sm font-semibold">Preferred time<input required type="time" value={time} onChange={e=>setTime(e.target.value)} className="field mt-1 w-full" /></label></div>
    {service.optionSchema.map((option,i)=><label key={i} className="block text-sm font-semibold mt-4">{option.label ?? `Preference ${i+1}`}{option.type==="select" ? <select required={!!option.required} value={preferences[option.label??String(i)]??""} onChange={e=>setPreferences(p=>({...p,[option.label??String(i)]:e.target.value}))} className="field mt-1 w-full"><option value="">Choose an option</option>{(option.choices??[]).map(choice=><option key={choice}>{choice}</option>)}</select> : <input required={!!option.required} placeholder={option.placeholder??"Enter your preference"} value={preferences[option.label??String(i)]??""} onChange={e=>setPreferences(p=>({...p,[option.label??String(i)]:e.target.value}))} className="field mt-1 w-full" />}</label>)}
    <label className="block text-sm font-semibold mt-4">Describe exactly what you want<textarea required rows={4} value={notes} onChange={e=>setNotes(e.target.value)} placeholder="For example: the style, colour, length, finish, occasion or any special requirements..." className="field mt-1 w-full" /></label>
    <label className="block text-sm font-semibold mt-4">Reference photo links (up to 5)<textarea rows={2} value={photos} onChange={e=>setPhotos(e.target.value)} placeholder="Paste image URLs, one per line" className="field mt-1 w-full" /><span className="block text-xs text-stone-500 mt-1">Photo upload storage will be connected separately; for now, paste links to reference images.</span></label>
    <button disabled={busy} className="btn-leaf w-full mt-5 disabled:opacity-50">{busy?"Sending request…":"Send booking request"}</button>{message&&<p role="status" className="text-sm mt-3 text-stone-700">{message}</p>}
    <p className="text-xs text-stone-500 mt-3">Displayed price: R{(service.priceCents/100).toFixed(2)}. Deposit and payment methods are not enabled yet.</p>
  </form>;
}
