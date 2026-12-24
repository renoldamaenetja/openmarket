"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";
import { SOUTH_AFRICAN_PROVINCES, getErrorMessage } from "@/lib/types";

export default function DeliveryZoneForm() {
  const router = useRouter();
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
    const form = new FormData(formElement);
    const fee = Number(form.get("fee"));
    if (!Number.isFinite(fee) || fee < 0 || fee > 100_000) {
      setIsError(true);
      setMessage("Enter a valid delivery fee.");
      submitLock.current = false;
      setBusy(false);
      return;
    }
    try {
      const db = createClient();
      const { error } = await db.from("delivery_zones").insert({
        zone_name: String(form.get("zone_name") || "").trim(),
        town: String(form.get("town") || "").trim(),
        province: String(form.get("province") || "Limpopo"),
        fee_cents: Math.round(fee * 100),
        coverage_note: String(form.get("coverage_note") || "").trim() || null,
        is_active: form.get("is_active") === "on",
      });
      if (error) throw error;
      formElement.reset();
      setMessage("Delivery zone saved.");
      router.refresh();
    } catch (err: unknown) {
      setIsError(true);
      setMessage(getErrorMessage(err, "Could not save delivery zone."));
    } finally {
      submitLock.current = false;
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="rounded-xl border border-stone-200 p-4 mt-4 grid sm:grid-cols-2 gap-3">
      <h3 className="sm:col-span-2 font-bold text-sm">Add verified delivery area</h3>
      <label className="text-xs font-bold">
        Zone name
        <input name="zone_name" required maxLength={100} className="input-field mt-1 py-2" placeholder="Tzaneen local" />
      </label>
      <label className="text-xs font-bold">
        Town or suburb
        <input name="town" required maxLength={100} className="input-field mt-1 py-2" />
      </label>
      <label className="text-xs font-bold">
        Province
        <select name="province" className="input-field mt-1 py-2">
          {SOUTH_AFRICAN_PROVINCES.map((province) => (
            <option key={province} value={province}>
              {province}
            </option>
          ))}
        </select>
      </label>
      <label className="text-xs font-bold">
        Customer delivery fee (R)
        <input name="fee" type="number" min="0" max="100000" step="0.01" required className="input-field mt-1 py-2" />
      </label>
      <label className="sm:col-span-2 text-xs font-bold">
        Coverage note (optional)
        <input name="coverage_note" maxLength={500} className="input-field mt-1 py-2" />
      </label>
      <label className="sm:col-span-2 flex items-center gap-2 text-xs">
        <input type="checkbox" name="is_active" className="h-4 w-4" />
        Enable this area for customer delivery quotes
      </label>
      <button type="submit" disabled={busy} className="sm:col-span-2 btn-primary py-2">
        {busy ? "Saving…" : "Save delivery area"}
      </button>
      {message && (
        <p role="status" className={`sm:col-span-2 text-xs ${isError ? "text-red-700" : "text-emerald-800"}`}>
          {message}
        </p>
      )}
    </form>
  );
}
