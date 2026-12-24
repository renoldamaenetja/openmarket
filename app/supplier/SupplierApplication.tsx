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
        contact_phone: String(form.get("phone") || "").trim() || null,
        province: String(form.get("province") || "Limpopo"),
        town: String(form.get("town") || "").trim() || null,
        terms_accepted_at: new Date().toISOString(),
      });
      if (error) throw error;
      formElement.reset();
      setMessage(
        "Application submitted. Your supplier account remains pending until OPENMARKET reviews it. No payment has been collected. If accepted, OPENMARKET will provide the supplier agreement and onboarding payment instructions."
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
      <h2 className="font-black text-xl">Apply to become a supplier</h2>
      <label className="text-sm font-bold">
        Business name
        <input name="business_name" required maxLength={120} className="input-field mt-1.5" />
      </label>
      <div className="grid sm:grid-cols-2 gap-4">
        <label className="text-sm font-bold">
          Business email
          <input name="email" type="email" required className="input-field mt-1.5" />
        </label>
        <label className="text-sm font-bold">
          Business phone
          <input name="phone" type="tel" className="input-field mt-1.5" />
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
          Town
          <input name="town" maxLength={100} className="input-field mt-1.5" />
        </label>
      </div>
      <label className="flex gap-3 text-sm leading-6">
        <input type="checkbox" required className="mt-1 h-4 w-4 shrink-0" />
        <span>
          I understand that my application must be reviewed and that the R250 once-off onboarding fee, pricing,
          commission, delivery and settlement terms will be set out in a separate supplier agreement before product
          onboarding begins.
        </span>
      </label>
      <button type="submit" disabled={busy} className="btn-primary">
        {busy ? "Submitting…" : "Submit supplier application"}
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
