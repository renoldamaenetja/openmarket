"use client";

import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";
import {
  MARKETPLACE_CATEGORIES,
  SOUTH_AFRICAN_PROVINCES,
  getErrorMessage,
} from "@/lib/types";

const requestCategories = [...MARKETPLACE_CATEGORIES, "Other"];

export default function RequestForm() {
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
        setMessage("Please sign in before submitting a request.");
        return;
      }
      const budgetRaw = String(form.get("budget") || "").trim();
      const budgetValue = budgetRaw ? Number(budgetRaw) : null;
      if (budgetValue !== null && (!Number.isFinite(budgetValue) || budgetValue < 0 || budgetValue > 10_000_000)) {
        setIsError(true);
        setMessage("Enter a valid maximum budget.");
        return;
      }
      const { error } = await supabase.from("customer_requests").insert({
        customer_id: user.id,
        title: String(form.get("title") || "").trim(),
        description: String(form.get("description") || "").trim(),
        category: String(form.get("category") || "Other"),
        budget_cents: budgetValue !== null ? Math.round(budgetValue * 100) : null,
        province: String(form.get("province") || "") || null,
        town: String(form.get("town") || "").trim() || null,
      });
      if (error) throw error;
      formElement.reset();
      setMessage("Your request has been submitted. Matching suppliers can respond with offers.");
    } catch (err: unknown) {
      setIsError(true);
      setMessage(getErrorMessage(err, "We could not submit your request. Please try again."));
    } finally {
      submitLock.current = false;
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="soft-card p-6 mt-6 grid gap-4">
      <h2 className="font-black text-xl">Post a new request</h2>
      <label className="font-bold text-sm">
        What are you looking for?
        <input
          name="title"
          required
          maxLength={100}
          className="input-field mt-1.5"
          placeholder="e.g. artificial rose bouquet"
        />
      </label>
      <label className="font-bold text-sm">
        Description
        <textarea
          name="description"
          required
          maxLength={1000}
          rows={4}
          className="input-field mt-1.5"
          placeholder="Describe the item, colour, size or quantity you need."
        />
      </label>
      <div className="grid sm:grid-cols-2 gap-4">
        <label className="font-bold text-sm">
          Category
          <select name="category" required className="input-field mt-1.5">
            {requestCategories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </label>
        <label className="font-bold text-sm">
          Maximum budget (R, optional)
          <input
            name="budget"
            type="number"
            min="0"
            max="10000000"
            step="0.01"
            inputMode="decimal"
            className="input-field mt-1.5"
            placeholder="e.g. 350"
          />
        </label>
      </div>
      <div className="grid sm:grid-cols-2 gap-4">
        <label className="font-bold text-sm">
          Province
          <select name="province" className="input-field mt-1.5">
            <option value="">Choose province</option>
            {SOUTH_AFRICAN_PROVINCES.map((province) => (
              <option key={province} value={province}>
                {province}
              </option>
            ))}
          </select>
        </label>
        <label className="font-bold text-sm">
          Town / area (optional)
          <input
            name="town"
            maxLength={100}
            className="input-field mt-1.5"
            placeholder="Town or suburb only"
          />
        </label>
      </div>
      <button type="submit" disabled={busy} className="btn-primary">
        {busy ? "Submitting…" : "Submit request"}
      </button>
      {message && (
        <p
          role="status"
          aria-live="polite"
          className={`text-sm ${isError ? "text-red-700" : "text-emerald-800"}`}
        >
          {message}{" "}
          {message.includes("sign in") && (
            <Link href="/login?next=/requests" className="underline font-bold">
              Sign in →
            </Link>
          )}
        </p>
      )}
      <p className="text-xs text-stone-500">
        Do not include your street address or private contact details. Suppliers receive only the general area
        needed to respond.
      </p>
    </form>
  );
}
