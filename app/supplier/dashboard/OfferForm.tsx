"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { getErrorMessage, type CustomerRequestRow } from "@/lib/types";
import { formatZar } from "@/lib/pricing";

export default function OfferForm({
  requests,
  enabled,
}: {
  requests: CustomerRequestRow[];
  enabled: boolean;
}) {
  const router = useRouter();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);

  async function submitOffer(event: FormEvent<HTMLFormElement>, requestId: string) {
    event.preventDefault();
    if (!enabled || busy) return;
    setBusy(true);
    setMessage("");
    setIsError(false);
    const formElement = event.currentTarget;
    try {
      const form = new FormData(formElement);
      const response = await fetch("/api/supplier/offers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          requestId,
          price: Number(form.get("price")),
          message: String(form.get("message") || "").trim(),
        }),
      });
      const data = (await response.json().catch(() => null)) as { error?: string } | null;
      if (!response.ok) throw new Error(data?.error || "Could not send offer.");
      formElement.reset();
      setSelectedId(null);
      setMessage("Offer sent to customer.");
      router.refresh();
    } catch (err: unknown) {
      setIsError(true);
      setMessage(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  if (requests.length === 0) {
    return <p className="text-sm text-stone-500 mt-3">No open customer requests right now.</p>;
  }

  return (
    <div className="mt-4 space-y-3">
      {message && (
        <p role="status" className={`text-sm ${isError ? "text-red-700" : "text-emerald-800"}`}>
          {message}
        </p>
      )}
      {requests.map((req) => (
        <div key={req.id} className="rounded-xl border border-stone-200 p-4">
          <div className="flex flex-wrap justify-between gap-2">
            <b className="text-sm">{req.title}</b>
            {req.budget_cents !== null && (
              <span className="text-xs font-semibold text-stone-600">
                Budget: {formatZar(req.budget_cents)}
              </span>
            )}
          </div>
          <p className="text-xs text-stone-500 mt-1">
            {req.category} · {[req.town, req.province].filter(Boolean).join(", ") || "Area not specified"}
          </p>
          {enabled && (
            <>
              <button
                type="button"
                className="mt-2 text-xs font-bold text-leaf underline"
                onClick={() => setSelectedId((prev) => (prev === req.id ? null : req.id))}
              >
                {selectedId === req.id ? "Cancel" : "Send an offer"}
              </button>
              {selectedId === req.id && (
                <form
                  onSubmit={(e) => submitOffer(e, req.id)}
                  className="mt-3 grid sm:grid-cols-[140px_1fr] gap-2"
                >
                  <input
                    name="price"
                    type="number"
                    min="0.01"
                    step="0.01"
                    required
                    placeholder="Price (R)"
                    className="input-field py-2 text-xs"
                  />
                  <input
                    name="message"
                    required
                    minLength={5}
                    maxLength={1500}
                    placeholder="Availability, item details and lead time"
                    className="input-field py-2 text-xs"
                  />
                  <button
                    type="submit"
                    disabled={busy}
                    className="sm:col-span-2 rounded-full bg-leaf px-4 py-2 text-xs font-bold text-white disabled:opacity-50"
                  >
                    {busy ? "Sending…" : "Submit offer"}
                  </button>
                </form>
              )}
            </>
          )}
        </div>
      ))}
    </div>
  );
}
