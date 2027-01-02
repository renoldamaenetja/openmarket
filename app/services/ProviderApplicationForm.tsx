"use client";

import { useState } from "react";

const categories = ["Nails & Beauty", "Barbers", "Phone Repairs", "Photography", "Makeup Artists", "Party Organizers", "Transport & Bolt Drivers"];
type ServiceRow = { name: string; details: string; price: string };

const fieldClass = "mt-2 block min-h-[50px] w-full rounded-xl border-2 border-stone-300 bg-white px-4 py-3 text-[15px] font-normal text-[#18221f] shadow-sm placeholder:text-stone-400 focus:border-[#1f6b50] focus:outline-none focus:ring-4 focus:ring-emerald-100";
const hintClass = "mt-1.5 block text-xs leading-5 text-stone-600";

export default function ProviderApplicationForm() {
  const [v, setV] = useState({ name: "", business: "", category: categories[0], location: "", channel: "WhatsApp", phone: "", whatsapp: "", email: "", description: "", vehicleRegistration: "", vehicleType: "", vehicleColor: "", vehicleSpecs: "" });
  const [rows, setRows] = useState<ServiceRow[]>([{ name: "", details: "", price: "" }]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [emailLink, setEmailLink] = useState("");
  const change = (k: string, value: string) => setV(p => ({ ...p, [k]: value }));

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setMessage(""); setEmailLink("");
    try {
      const payload = { ...v, services: rows.filter(x => x.name.trim()), priceList: rows.filter(x => x.name.trim() && x.price.trim()).map(x => ({ service: x.name, price: x.price, details: x.details })) };
      const res = await fetch("/api/service-provider-applications", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Could not submit your application.");
      const lines = payload.services.map((x, i) => `${i + 1}. ${x.name}\n   Details: ${x.details || "Not provided"}\n   Price: ${x.price || "To be discussed"}`).join("\n");
      const body = `Hello OPENMARKET team,\n\nI have submitted my service provider application.\nName: ${v.name}\nBusiness: ${v.business || "Not provided"}\nCategory: ${v.category}\nLocation: ${v.location}\nPreferred contact: ${v.channel}\nPhone: ${v.phone}\nWhatsApp: ${v.whatsapp}\nEmail: ${v.email}\nVehicle registration: ${v.vehicleRegistration || "Not provided"}\nVehicle type: ${v.vehicleType || "Not provided"}\nVehicle colour: ${v.vehicleColor || "Not provided"}\nVehicle specifications: ${v.vehicleSpecs || "Not provided"}\nServices:\n${lines}\nAdditional information: ${v.description}\n\nApplication reference: ${data.applicationId}\n\nThank you.`;
      setEmailLink("mailto:openmarket323@gmail.com?subject=" + encodeURIComponent("OPENMARKET service provider application - " + v.name) + "&body=" + encodeURIComponent(body));
      setMessage("Thank you! We have received and recorded your application. Our team will review your information and contact you using your preferred channel. Your services will not appear in the store unless our admin team approves them.");
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Submission failed. Please try again.");
    } finally { setBusy(false); }
  }

  return (
    <section id="provider-application" className="mt-12 scroll-mt-24 overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-[0_18px_55px_rgba(24,34,31,0.08)]">
      <div className="border-b border-stone-200 bg-[#edf4ef] px-5 py-7 sm:px-9 sm:py-9">
        <p className="eyebrow">Become an OPENMARKET service provider</p>
        <h2 className="mt-2 text-2xl font-black tracking-tight text-[#18221f] sm:text-3xl">Let’s get your services listed.</h2>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-stone-700 sm:text-base">Tell us about your work, where you operate and how customers can reach you. You can add more than one service and leave prices blank if you prefer to quote customers.</p>
        <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#18563f]">
          <span className="h-2 w-2 rounded-full bg-[#1f8b5e]" /> Applications are reviewed before any listing goes live
        </div>
      </div>

      <form onSubmit={submit} className="space-y-8 px-5 py-7 sm:px-9 sm:py-9">
        <section>
          <div className="mb-4 flex items-center gap-3"><span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#1f6b50] text-sm font-black text-white">1</span><div><h3 className="text-lg font-extrabold text-[#18221f]">Your details</h3><p className="text-sm text-stone-600">Who will we be speaking with?</p></div></div>
          <div className="grid gap-5 sm:grid-cols-2">
            <label className="block text-sm font-bold text-[#26352e]">Your full name <span className="text-red-700">*</span><input required autoComplete="name" value={v.name} onChange={e => change("name", e.target.value)} className={fieldClass} placeholder="e.g. Thandi Mokoena" /><span className={hintClass}>Enter the name of the person responsible for this application.</span></label>
            <label className="block text-sm font-bold text-[#26352e]">Business name <span className="font-normal text-stone-500">(optional)</span><input value={v.business} onChange={e => change("business", e.target.value)} className={fieldClass} placeholder="Your business or trading name" /><span className={hintClass}>If you work independently, you can leave this blank.</span></label>
            <label className="block text-sm font-bold text-[#26352e]">Service category <span className="text-red-700">*</span><select value={v.category} onChange={e => change("category", e.target.value)} className={fieldClass}>{categories.map(x => <option key={x}>{x}</option>)}</select><span className={hintClass}>Choose the category that best describes your main service.</span></label>
            <label className="block text-sm font-bold text-[#26352e]">Town, suburb or area <span className="text-red-700">*</span><input required value={v.location} onChange={e => change("location", e.target.value)} className={fieldClass} placeholder="e.g. Thohoyandou, Block Q" /><span className={hintClass}>Tell customers and our team where you are based or operate.</span></label>
          </div>
        </section>

        {v.category === "Transport & Bolt Drivers" && <section className="border-t border-stone-200 pt-7">
          <h3 className="text-lg font-extrabold text-[#18221f]">Vehicle details</h3>
          <p className="mt-1 text-sm text-stone-600">Required for Bolt and transport providers.</p>
          <div className="mt-4 grid gap-5 sm:grid-cols-2">
            <label className="block text-sm font-bold text-[#26352e]">Vehicle registration / licence plate *<input required value={v.vehicleRegistration} onChange={e => change("vehicleRegistration", e.target.value.toUpperCase())} className={fieldClass} placeholder="e.g. ABC 123 L" /><span className={hintClass}>For admin verification; not displayed publicly by default.</span></label>
            <label className="block text-sm font-bold text-[#26352e]">Vehicle type / make and model *<input required value={v.vehicleType} onChange={e => change("vehicleType", e.target.value)} className={fieldClass} placeholder="e.g. Toyota Corolla, VW Polo, sedan" /><span className={hintClass}>Tell customers what car you will arrive in.</span></label>
            <label className="block text-sm font-bold text-[#26352e]">Vehicle colour *<input required value={v.vehicleColor} onChange={e => change("vehicleColor", e.target.value)} className={fieldClass} placeholder="e.g. White, silver or blue" /><span className={hintClass}>Enter the main exterior colour.</span></label>
            <label className="block text-sm font-bold text-[#26352e] sm:col-span-2">Optional vehicle specifications<textarea rows={3} value={v.vehicleSpecs} onChange={e => change("vehicleSpecs", e.target.value)} className={fieldClass} placeholder="e.g. 2021 model, 4 doors, passenger seats, air conditioning or boot space" /><span className={hintClass}>Add any useful details customers should know. This field is optional.</span></label>
          </div>
        </section>}
        <section className="border-t border-stone-200 pt-7">
          <div className="mb-4 flex items-center gap-3"><span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#1f6b50] text-sm font-black text-white">2</span><div><h3 className="text-lg font-extrabold text-[#18221f]">Contact information</h3><p className="text-sm text-stone-600">How should OPENMARKET reach you?</p></div></div>
          <div className="grid gap-5 sm:grid-cols-2">
            <label className="block text-sm font-bold text-[#26352e]">Preferred contact method <span className="text-red-700">*</span><select value={v.channel} onChange={e => change("channel", e.target.value)} className={fieldClass}>{["WhatsApp", "Phone call", "Email", "SMS"].map(x => <option key={x}>{x}</option>)}</select><span className={hintClass}>We will use this method first when following up.</span></label>
            <label className="block text-sm font-bold text-[#26352e]">Phone number<input value={v.phone} onChange={e => change("phone", e.target.value)} className={fieldClass} placeholder="e.g. 071 234 5678" /><span className={hintClass}>Include the number you answer regularly.</span></label>
            <label className="block text-sm font-bold text-[#26352e]">WhatsApp number<input value={v.whatsapp} onChange={e => change("whatsapp", e.target.value)} className={fieldClass} placeholder="e.g. 071 234 5678" /><span className={hintClass}>Add this if it is different from your phone number.</span></label>
            <label className="block text-sm font-bold text-[#26352e]">Email address<input type="email" value={v.email} onChange={e => change("email", e.target.value)} className={fieldClass} placeholder="you@example.com" /><span className={hintClass}>Optional if you have provided another contact method.</span></label>
          </div>
          <p className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm leading-6 text-amber-950">Please provide at least one working phone, WhatsApp or email contact. If you select WhatsApp or Email as your preferred method, make sure you provide that detail.</p>
        </section>

        <section className="border-t border-stone-200 pt-7">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3"><span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#1f6b50] text-sm font-black text-white">3</span><div><h3 className="text-lg font-extrabold text-[#18221f]">Your services</h3><p className="text-sm text-stone-600">Add each service as its own item.</p></div></div>
            <button type="button" onClick={() => setRows(x => [...x, { name: "", details: "", price: "" }])} className="rounded-full border-2 border-[#1f6b50] bg-white px-4 py-2.5 text-sm font-bold text-[#18563f] hover:bg-[#edf4ef]">+ Add a service</button>
          </div>
          <div className="space-y-4">
            {rows.map((row, i) => <div key={i} className="rounded-2xl border border-stone-300 bg-[#fafbf9] p-4 sm:p-5">
              <div className="mb-4 flex items-center justify-between"><h4 className="font-extrabold text-[#26352e]">Service {i + 1}</h4>{rows.length > 1 && <button type="button" onClick={() => setRows(x => x.filter((_, j) => j !== i))} className="rounded-lg px-3 py-2 text-xs font-bold text-red-700 hover:bg-red-50">Remove</button>}</div>
              <div className="grid gap-5 sm:grid-cols-2">
                <label className="block text-sm font-bold text-[#26352e]">Service name <span className="text-red-700">*</span><input required={i === 0} value={row.name} onChange={e => setRows(x => x.map((r, j) => i === j ? { ...r, name: e.target.value } : r))} className={fieldClass} placeholder="e.g. Gel nails, fade haircut, event photography" /><span className={hintClass}>Use a clear name customers will understand.</span></label>
                <label className="block text-sm font-bold text-[#26352e]">Price <span className="font-normal text-stone-500">(optional)</span><input value={row.price} onChange={e => setRows(x => x.map((r, j) => i === j ? { ...r, price: e.target.value } : r))} className={fieldClass} placeholder="e.g. R250 or quote on request" /><span className={hintClass}>You can leave this blank if the price depends on the request.</span></label>
              </div>
              <label className="mt-5 block text-sm font-bold text-[#26352e]">What does this service include?<textarea rows={3} value={row.details} onChange={e => setRows(x => x.map((r, j) => i === j ? { ...r, details: e.target.value } : r))} className={fieldClass + " min-h-[104px] resize-y"} placeholder="Describe options, duration, what is included, travel availability or requirements." /><span className={hintClass}>Give customers a useful idea of what they can expect.</span></label>
            </div>)}
          </div>
        </section>

        <section className="border-t border-stone-200 pt-7">
          <div className="mb-3 flex items-center gap-3"><span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#1f6b50] text-sm font-black text-white">4</span><div><h3 className="text-lg font-extrabold text-[#18221f]">Anything else?</h3><p className="text-sm text-stone-600">Share extra details that may help us review your application.</p></div></div>
          <label className="block text-sm font-bold text-[#26352e]">Additional information <span className="font-normal text-stone-500">(optional)</span><textarea rows={4} value={v.description} onChange={e => change("description", e.target.value)} className={fieldClass + " min-h-[120px] resize-y"} placeholder="Experience, portfolio links, operating hours, equipment or special arrangements." /><span className={hintClass}>Do not include passwords or sensitive personal information.</span></label>
        </section>

        <div className="border-t border-stone-200 pt-6">
          <button disabled={busy} className="btn-leaf min-h-[52px] w-full rounded-xl px-7 text-base sm:w-auto">{busy ? "Submitting application…" : "Submit provider application"}</button>
          <p className="mt-3 text-xs leading-5 text-stone-600">Your application is saved for review. Submitting this form does not publish your business; OPENMARKET must approve your provider profile and service listings first.</p>
        </div>
      </form>
      {message && <div role="status" className="mx-5 mb-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-sm leading-6 text-[#164b36] sm:mx-9"><p className="font-semibold">{message}</p>{emailLink && <a href={emailLink} className="mt-3 inline-flex font-bold underline underline-offset-4">Open pre-filled email to OPENMARKET →</a>}</div>}
    </section>
  );
}
