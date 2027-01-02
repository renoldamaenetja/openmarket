"use client";

import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";
import { MARKETPLACE_CATEGORIES, MARKETPLACE_CLOTHING_FOOTWEAR_CATEGORIES, SOUTH_AFRICAN_PROVINCES, getErrorMessage } from "@/lib/types";

export default function SupplierApplication() {
  const [busy, setBusy] = useState(false);
  const submitLock = useRef(false);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [targetNet, setTargetNet] = useState("100");
  const safeNet = Math.max(0, Number(targetNet) || 0);
  const markup = safeNet * 0.125;
  const suggestedPrice = safeNet + markup;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitLock.current) return;
    submitLock.current = true;
    setBusy(true);
    setMessage("");
    setIsError(false);
    const formElement = event.currentTarget;
    try {
      const form = new FormData(formElement);
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        setIsError(true);
        setMessage("Please sign in before applying.");
        return;
      }
      const application = {
        business_name: String(form.get("business_name") || "").trim(),
        contact_email: String(form.get("email") || "").trim(),
        contact_phone: String(form.get("phone") || "").trim(),
        whatsapp_number: String(form.get("whatsapp_number") || "").trim(),
        category: String(form.get("category") || "").trim(),
        province: String(form.get("province") || "Limpopo"),
        res: String(form.get("res") || "").trim() || null,
        terms_accepted_at: new Date().toISOString(),
      };

      // A previous attempt may already have created this user's supplier row.
      // Update that pending/rejected application instead of failing on the unique owner_user_id constraint.
      const { data: existing, error: lookupError } = await supabase
        .from("suppliers")
        .select("id,status")
        .eq("owner_user_id", user.id)
        .maybeSingle();
      if (lookupError) throw lookupError;

      if (existing?.status === "approved") {
        setMessage("Your supplier application is already approved. Open your supplier dashboard to continue.");
        return;
      }
      if (existing?.status === "suspended") {
        setIsError(true);
        setMessage("This supplier account is currently suspended. Please contact OPENMARKET support for help.");
        return;
      }

      const { error } = existing
        ? await supabase.from("suppliers").update({
            ...application,
            status: "pending",
          }).eq("id", existing.id).eq("owner_user_id", user.id)
        : await supabase.from("suppliers").insert({
            ...application,
            owner_user_id: user.id,
          });
      if (error) throw error;
      formElement.reset();
      setMessage(
        "Your application has been submitted or updated and is pending review. If accepted, OPENMARKET will contact you about the separate participation and commercial agreement. No payment has been collected."
      );
    } catch (err: unknown) {
      setIsError(true);
      setMessage(getErrorMessage(err, "We could not submit your application."));
    } finally {
      submitLock.current = false;
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="soft-card p-6 mt-8 grid gap-4">
      <h2 className="font-black text-xl">Apply to join the student marketplace</h2>
      <div className="rounded-xl border border-leaf/30 bg-leaf/5 p-4 text-sm leading-6"><b>How OPENMARKET payments work</b><p className="mt-1">OPENMARKET adds a 12.5% markup to your supplier price. You receive your full supplier price for each sold item. Supplier payments are processed weekly, with an itemised sales statement showing products sold, quantities, supplier amounts, OPENMARKET markup and totals.</p></div>
      <p className="text-sm text-stone-600 leading-6">
        Tell us about your business and how customers can contact you.
      </p>
      <label className="text-sm font-bold">
        Business name
        <input
          name="business_name"
          required
          maxLength={120}
          autoComplete="organization"
          className="input-field mt-1.5"
          placeholder="Enter your business name"
        />
      </label>
      <label className="text-sm font-bold">
        Business email
        <input
          name="email"
          type="email"
          required
          autoComplete="email"
          className="input-field mt-1.5"
          placeholder="you@business.co.za"
        />
      </label>
      <div className="grid sm:grid-cols-2 gap-4">
        <label className="text-sm font-bold">
          Business phone number
          <input
            name="phone"
            type="tel"
            required
            autoComplete="tel"
            className="input-field mt-1.5"
            placeholder="e.g. 071 123 4567"
          />
        </label>
        <label className="text-sm font-bold">
          WhatsApp number
          <input
            name="whatsapp_number"
            type="tel"
            required
            className="input-field mt-1.5"
            placeholder="e.g. 071 123 4567"
          />
        </label>
      </div>
      <label className="text-sm font-bold">
        What do you sell?
        <select name="category" required className="input-field mt-1.5">
          <option value="">Select your main category</option>
          <optgroup label="Clothing and Footwear">
            {MARKETPLACE_CLOTHING_FOOTWEAR_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category.replace("Clothing and Footwear – ", "")}
              </option>
            ))}
          </optgroup>
          {MARKETPLACE_CATEGORIES.filter(
            (category) => !MARKETPLACE_CLOTHING_FOOTWEAR_CATEGORIES.includes(category as (typeof MARKETPLACE_CLOTHING_FOOTWEAR_CATEGORIES)[number])
          ).map((category) => (
            <option key={category} value={category}>{category}</option>
          ))}
        </select>
      </label>
      <div className="grid sm:grid-cols-2 gap-4">
        <label className="text-sm font-bold">
          Province
          <select name="province" required className="input-field mt-1.5">
            {SOUTH_AFRICAN_PROVINCES.map((province) => (
              <option key={province} value={province}>
                {province}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm font-bold">
          Res
          <input
            name="res"
            maxLength={120}
            className="input-field mt-1.5"
            placeholder="e.g. Res 1, Res 2 or off-campus"
          />
        </label>
      </div>
      <div className="rounded-xl border border-stone-200 p-4 grid gap-2">
        <h3 className="font-bold">12.5% OPENMARKET product markup</h3>
        <p className="text-xs text-stone-600">Enter your supplier price. OPENMARKET adds 12.5% to calculate the customer price. You receive your full supplier price before any separately agreed adjustments.</p>
        <label className="text-sm font-semibold">Your supplier price (R)
          <input type="number" min="0" step="0.01" value={targetNet} onChange={(event) => setTargetNet(event.target.value)} className="input-field mt-1.5" />
        </label>
        <div className="text-sm grid grid-cols-2 gap-2">
          <span>Suggested listing price</span><b className="text-right">R{suggestedPrice.toFixed(2)}</b>
          <span>OPENMARKET markup (12.5%)</span><b className="text-right">R{markup.toFixed(2)}</b>
          <span>Customer selling price</span><b className="text-right">R{suggestedPrice.toFixed(2)}</b>
        </div>
      </div>
      <div className="rounded-xl border border-stone-200 p-4 grid gap-2">
        <h3 className="font-bold">Send your product details to OPENMARKET</h3>
        <p className="text-sm text-stone-600 leading-6">
          After applying, send your product photos and details to our official WhatsApp number.
          Include the product name, category, size or dimensions, colour, specifications and your selling price.
        </p>
        <a
          href="https://wa.me/27638564637?text=Hello%20OPENMARKET%2C%20I%20have%20submitted%20my%20supplier%20application.%20I%20would%20like%20to%20send%20my%20product%20details.%0A%0ABusiness%20name%3A%0AProduct%20name%3A%0ACategory%3A%0ASize%20%2F%20dimensions%3A%0AColour%3A%0ASpecifications%3A%0ASelling%20price%3A%0AStock%20available%3A"
          target="_blank"
          rel="noopener noreferrer"
          className="btn-secondary text-center"
        >
          Send product details on WhatsApp: 063 856 4637
        </a>
        <p className="text-xs text-stone-500">Please attach clear product photos in the WhatsApp chat. The link opens WhatsApp; it does not submit products automatically.</p>
      </div>
      <label className="flex gap-3 text-sm leading-6">
        <input type="checkbox" required className="mt-1 h-4 w-4 shrink-0" />
        <span>
          I understand that my application will be reviewed; OPENMARKET adds a 12.5% markup to my supplier price; supplier payments are scheduled weekly; and participation and commercial terms will be confirmed in a separate agreement. Suppliers control their products, base prices and delivery arrangements.
        </span>
      </label>
      <button type="submit" disabled={busy} className="btn-primary">
        {busy ? "Submitting…" : "Apply to join OPENMARKET"}
      </button>
      {message && (
        <p
          role="status"
          aria-live="polite"
          className={`text-sm ${isError ? "text-red-700" : "text-emerald-800"}`}
        >
          {message}{" "}
          {message.includes("sign in") && (
            <Link href="/login?next=/supplier" className="underline font-bold">
              Sign in →
            </Link>
          )}
        </p>
      )}
    </form>
  );
}
