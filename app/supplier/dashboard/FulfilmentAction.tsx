"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { getErrorMessage } from "@/lib/types";

const NEXT_STEP_MAP: Record<string, { status: string; label: string } | undefined> = {
  awaiting_supplier: { status: "accepted", label: "Accept order" },
  accepted: { status: "preparing", label: "Start preparing" },
  preparing: { status: "dispatched", label: "Mark dispatched" },
  dispatched: { status: "delivered", label: "Mark delivered" },
};

export default function FulfilmentAction({
  id,
  currentStatus,
  enabled,
}: {
  id: string;
  currentStatus: string;
  enabled: boolean;
}) {
  const router = useRouter();
  const nextStep = NEXT_STEP_MAP[currentStatus];
  const [carrier, setCarrier] = useState("");
  const [trackingReference, setTrackingReference] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);

  if (!nextStep) return null;

  async function advance() {
    if (!nextStep || busy || !enabled) return;
    setBusy(true);
    setMessage("");
    setIsError(false);
    try {
      const response = await fetch(`/api/supplier/fulfilments/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: nextStep.status,
          carrier: nextStep.status === "dispatched" ? carrier.trim() : undefined,
          trackingReference: nextStep.status === "dispatched" ? trackingReference.trim() : undefined,
        }),
      });
      const data = (await response.json().catch(() => null)) as { error?: string } | null;
      if (!response.ok) throw new Error(data?.error || "Could not update fulfilment.");
      setMessage(`Updated to ${nextStep.status}.`);
      router.refresh();
    } catch (err: unknown) {
      setIsError(true);
      setMessage(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mt-3 space-y-2">
      {nextStep.status === "dispatched" && (
        <div className="grid sm:grid-cols-2 gap-2">
          <input
            value={carrier}
            onChange={(e) => setCarrier(e.target.value)}
            maxLength={80}
            placeholder="Courier / carrier (optional)"
            className="input-field py-2 text-xs"
          />
          <input
            value={trackingReference}
            onChange={(e) => setTrackingReference(e.target.value)}
            maxLength={120}
            placeholder="Tracking reference (optional)"
            className="input-field py-2 text-xs"
          />
        </div>
      )}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          disabled={!enabled || busy}
          onClick={advance}
          className="rounded-full bg-ink px-4 py-2 text-xs font-bold text-white disabled:opacity-50"
        >
          {busy ? "Updating…" : nextStep.label}
        </button>
        {message && (
          <span role="status" className={`text-xs ${isError ? "text-red-700" : "text-emerald-800"}`}>
            {message}
          </span>
        )}
      </div>
    </div>
  );
}
