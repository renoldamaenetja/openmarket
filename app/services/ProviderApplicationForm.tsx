"use client";
import {useState} from "react";
const categories=["Nails & Beauty","Barbers","Photography","Makeup Artists","Party Organizers","Transport & Bolt Drivers"];
type ServiceRow={name:string;details:string;price:string};
export default function ProviderApplicationForm(){
 const [v,setV]=useState({name:"",business:"",category:categories[0],location:"",channel:"WhatsApp",phone:"",whatsapp:"",email:"",description:""});
 const [rows,setRows]=useState<ServiceRow[]>([{name:"",details:"",price:""}]);
 const [busy,setBusy]=useState(false);const [message,setMessage]=useState("");const [emailLink,setEmailLink]=useState("");
 const change=(k:string,value:string)=>setV(p=>({...p,[k]:value}));
 async function submit(e:React.FormEvent){e.preventDefault();setBusy(true);setMessage("");setEmailLink("");
 try{const payload={...v,services:rows.filter(x=>x.name.trim()),priceList:rows.filter(x=>x.name.trim()&&x.price.trim()).map(x=>({service:x.name,price:x.price,details:x.details}))};
 const res=await fetch("/api/service-provider-applications",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)});
 const data=await res.json();if(!res.ok)throw new Error(data.error??"Could not submit your application.");
 const lines=payload.services.map((x,i)=>`${i+1}. ${x.name}\n   Details: ${x.details||"Not provided"}\n   Price: ${x.price||"To be discussed"}`).join("\n");
 const body=`Hello OPENMARKET team,\n\nI have submitted my service provider application. Please find my details below:\nName: ${v.name}\nBusiness: ${v.business||"Not registered / not provided"}\nCategory: ${v.category}\nLocation: ${v.location}\nPreferred contact: ${v.channel}\nPhone: ${v.phone}\nWhatsApp: ${v.whatsapp}\nEmail: ${v.email}\nServices:\n${lines}\nAdditional information: ${v.description}\n\nApplication reference: ${data.applicationId}\n\nThank you.`;
 setEmailLink("mailto:openmarket323@gmail.com?subject="+encodeURIComponent("OPENMARKET service provider application - "+v.name)+"&body="+encodeURIComponent(body));
 setMessage("Thank you! We have received and recorded your application. Our team will review your information and contact you using your preferred channel. Your services will not appear in the store unless our admin team approves them.");
 }catch(err){setMessage(err instanceof Error?err.message:"Submission failed. Please try again.");}finally{setBusy(false);}}
 return <section id="provider-application" className="mt-12 rounded-3xl border border-stone-200 bg-white p-5 sm:p-8 shadow-sm"><p className="eyebrow">Join the service marketplace</p><h2 className="text-2xl sm:text-3xl font-black mt-1">Tell us about your services</h2><p className="text-sm text-stone-600 mt-2 max-w-2xl">Complete this short form once. It helps us collect the right details from the start. You can review the information in a pre-filled email after submitting.</p>
 <form onSubmit={submit} className="mt-6 space-y-5">
 <div><h3 className="font-bold">Your details</h3><div className="grid sm:grid-cols-2 gap-3 mt-3">
 <label className="text-sm font-semibold">Your full name *<input required value={v.name} onChange={e=>change("name",e.target.value)} className="field mt-1 w-full" autoComplete="name"/></label>
 <label className="text-sm font-semibold">Business name (if available)<input value={v.business} onChange={e=>change("business",e.target.value)} className="field mt-1 w-full" placeholder="Optional"/></label>
 <label className="text-sm font-semibold">Service category *<select value={v.category} onChange={e=>change("category",e.target.value)} className="field mt-1 w-full">{categories.map(x=><option key={x}>{x}</option>)}</select></label>
 <label className="text-sm font-semibold">Your location *<input required value={v.location} onChange={e=>change("location",e.target.value)} className="field mt-1 w-full" placeholder="Town / suburb / area"/></label>
 </div></div>
 <div><h3 className="font-bold">How can we contact you?</h3><p className="text-xs text-stone-500 mt-1">Choose the channel you prefer. Please provide at least one matching contact detail.</p><div className="grid sm:grid-cols-2 gap-3 mt-3">
 <label className="text-sm font-semibold">Preferred communication channel *<select value={v.channel} onChange={e=>change("channel",e.target.value)} className="field mt-1 w-full">{["WhatsApp","Phone call","Email","SMS"].map(x=><option key={x}>{x}</option>)}</select></label>
 <label className="text-sm font-semibold">Phone number<input value={v.phone} onChange={e=>change("phone",e.target.value)} className="field mt-1 w-full" placeholder="e.g. 07x xxx xxxx"/></label>
 <label className="text-sm font-semibold">WhatsApp number<input value={v.whatsapp} onChange={e=>change("whatsapp",e.target.value)} className="field mt-1 w-full"/></label>
 <label className="text-sm font-semibold">Email address<input type="email" value={v.email} onChange={e=>change("email",e.target.value)} className="field mt-1 w-full"/></label>
 </div></div>
 <div><div className="flex flex-wrap items-center justify-between gap-2"><div><h3 className="font-bold">What services do you offer?</h3><p className="text-xs text-stone-500 mt-1">Add each service separately. Prices are optional.</p></div><button type="button" onClick={()=>setRows(x=>[...x,{name:"",details:"",price:""}])} className="btn-secondary text-xs px-3 py-2">+ Add another service</button></div>
 <div className="space-y-3 mt-3">{rows.map((row,i)=><div key={i} className="rounded-xl bg-stone-50 p-4"><div className="flex justify-between items-center"><b className="text-sm">Service {i+1}</b>{rows.length>1&&<button type="button" onClick={()=>setRows(x=>x.filter((_,j)=>j!==i))} className="text-xs text-red-700 underline">Remove</button>}</div><div className="grid sm:grid-cols-2 gap-3 mt-2"><label className="text-sm font-semibold">Service name<input value={row.name} onChange={e=>setRows(x=>x.map((r,j)=>i===j?{...r,name:e.target.value}:r))} className="field mt-1 w-full" placeholder="e.g. Gel nails / Fade haircut / Event photos"/></label><label className="text-sm font-semibold">Price (optional)<input value={row.price} onChange={e=>setRows(x=>x.map((r,j)=>i===j?{...r,price:e.target.value}:r))} className="field mt-1 w-full" placeholder="e.g. R250 or quote on request"/></label></div><label className="block text-sm font-semibold mt-2">What does this service include?<textarea rows={2} value={row.details} onChange={e=>setRows(x=>x.map((r,j)=>i===j?{...r,details:e.target.value}:r))} className="field mt-1 w-full" placeholder="Describe options, duration, what is included, travel availability, etc."/></label></div>)}</div></div>
 <label className="block text-sm font-semibold">Anything else we should know? (optional)<textarea rows={3} value={v.description} onChange={e=>change("description",e.target.value)} className="field mt-1 w-full" placeholder="Share your experience, portfolio links, operating hours or special arrangements."/></label>
 <button disabled={busy} className="btn-leaf w-full sm:w-auto px-7 disabled:opacity-50">{busy?"Submitting…":"Submit provider application"}</button>
 </form>
 {message&&<div role="status" className="mt-5 rounded-xl bg-stone-50 p-4 text-sm"><p>{message}</p>{emailLink&&<a href={emailLink} className="inline-block mt-3 font-bold text-leaf underline">Open pre-filled email to OPENMARKET →</a>}</div>}
 <p className="text-xs text-stone-500 mt-4">Submitting this form does not publish your business. Every provider and service listing must first be reviewed and approved by OPENMARKET.</p>
 </section>;
}
