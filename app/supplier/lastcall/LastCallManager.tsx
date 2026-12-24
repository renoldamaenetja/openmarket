"use client";

import { useState, type FormEvent } from "react";
import { Trash2 } from "lucide-react";
import { formatZar } from "@/lib/pricing";
import { getErrorMessage, type LastCallSlot } from "@/lib/types";

export default function LastCallManager({
  enabled,
  initial,
}: {
  enabled: boolean;
  initial: LastCallSlot[];
}) {
  const [slots, setSlots] = useState<LastCallSlot[]>(initial);
  const [msg, setMsg] = useState("");
  const [isError, setIsError] = useState(false);
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!enabled || busy) return;
    setBusy(true);
    setMsg("");
    setIsError(false);
    const formElement = event.currentTarget;
    try {
      const form = new FormData(formElement);
      const response = await fetch("/api/supplier/lastcall", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: form.get("title"),
          description: form.get("description"),
          startsAt: form.get("startsAt"),
          endsAt: form.get("endsAt"),
          price: Number(form.get("price")),
          capacity: Number(form.get("capacity")),
        }),
      });
      const data = (await response.json().catch(() => null)) as
        | { slot?: LastCallSlot; error?: string }
        | null;
      if (!response.ok || !data?.slot) {
        throw new Error(data?.error || "Could not create slot.");
      }
      setSlots((prev) => [data.slot as LastCallSlot, ...prev]);
      formElement.reset();
      setMsg("LASTCALL slot created.");
    } catch (err: unknown) {
      setIsError(true);
      setMsg(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  async function removeSlot(id: string) {
    if (!enabled || busy) return;
    setBusy(true);
    setMsg("");
    setIsError(false);
    try {
      const response = await fetch(`/api/supplier/lastcall?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      if (!response.ok) {
        throw new Error("Could not remove appointment slot.");
      }
      setSlots((prev) => prev.filter((slot) => slot.id !== id));
      setMsg("Slot removed.");
    } catch (err: unknown) {
      setIsError(true);
      setMsg(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid lg:grid-cols-2 gap-6 mt-6 items-start">
      <form onSubmit={submit} className="soft-card p-5 sm:p-6 grid gap-3.5">
        <h2 className="font-black text-xl">Create an appointment</h2>
        {!enabled && (
          <p className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
            Supplier approval is required before publishing LASTCALL appointments.
          </p>
        )}
        <label className="text-sm font-bold">
          Service name
          <input required name="title" maxLength={120} placeholder="e.g. Gel manicure slot" className="input-field mt-1" />
        </label>
        <label className="text-sm font-bold">
          Description
          <textarea name="description" rows={3} maxLength={2000} placeholder="Service details and arrival notes" className="input-field mt-1" />
        </label>
        <div className="grid sm:grid-cols-2 gap-3">
          <label className="text-sm font-bold">
            Starts
            <input required name="startsAt" type="datetime-local" className="input-field mt-1" />
          </label>
          <label className="text-sm font-bold">
            Ends
            <input required name="endsAt" type="datetime-local" className="input-field mt-1" />
          </label>
        </div>
        <div className="grid sm:grid-cols-2 gap-3">
          <label className="text-sm font-bold">
            Price (R)
            <input required name="price" type="number" min="0.01" step="0.01" className="input-field mt-1" />
          </label>
          <label className="text-sm font-bold">
            Capacity
            <input required name="capacity" type="number" min="1" max="30" defaultValue="1" className="input-field mt-1" />
          </label>
        </div>
        <button type="submit" disabled={!enabled || busy} className="btn-leaf">
          {busy ? "Saving…" : "Create slot"}
        </button>
        {msg && (
          <p role="status" className={`text-sm ${isError ? "text-red-700" : "text-emerald-800"}`}>
            {msg}
          </p>
        )}
      </form>

      <section className="soft-card p-5 sm:p-6">
        <h2 className="font-black text-xl">Your slots ({slots.length})</h2>
        <div className="divide-y divide-stone-200 mt-4">
          {slots.map((slot) => (
            <div className="py-3 flex items-start justify-between gap-3" key={slot.id}>
              <div>
                <b className="text-sm">{slot.service_title}</b>
                <p className="text-xs text-stone-500 mt-0.5">
                  {new Date(slot.starts_at).toLocaleString("en-ZA")} · {formatZar(slot.price_cents)} ·{" "}
                  {slot.status}
                </p>
              </div>
              {enabled && slot.status === "available" && (
                <button
                  type="button"
                  onClick={() => removeSlot(slot.id)}
                  aria-label={`Remove ${slot.service_title}`}
                  className="btn-danger px-3"
                >
                  <Trash2 size={13} />
                </button>
              )}
            </div>
          ))}
          {slots.length === 0 && <p className="text-sm text-stone-500 py-4">No slots created yet.</p>}
        </div>
      </section>
    </div>
  );
}
