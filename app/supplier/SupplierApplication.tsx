"use client";

import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";
import { SOUTH_AFRICAN_PROVINCES, getErrorMessage } from "@/lib/types";

export default function SupplierApplication() {
  const [busy, setBusy] = useState(false);
  const submitLock = useRef(false);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);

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
      const { error } = await supabase.from("suppliers").insert({
        owner_user_id: user.id,
        business_name: String(form.get("business_name") || "").trim(),
        contact_email: String(form.get("email") || "").trim(),
        contact_phone: String(form.get("phone") || "").trim(),
        whatsapp_number: String(form.get("whatsapp_number") || "").trim(),
        province: String(form.get("province") || "Limpopo"),
        res: String(form.get("res") || "").trim() || null,
        terms_accepted_at: new Date().toISOString(),
      });
      if (error) throw error;
      formElement.reset();
      setMessage(
        "Application submitted. Your application is pending review. If accepted, OPENMARKET will contact you about the separate participation and commercial agreement. No payment has been collected."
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
      <label className="flex gap-3 text-sm leading-6">
        <input type="checkbox" required className="mt-1 h-4 w-4 shrink-0" />
        <span>
          I understand that my application will be reviewed and that participation and any
          commercial terms will be confirmed in a separate agreement. Suppliers control their
          products, prices and delivery arrangements.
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
