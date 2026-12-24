"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { formatStatusLabel, getErrorMessage } from "@/lib/types";

const RETURN_STATUSES = [
  "received",
  "under_review",
  "return_arranged",
  "inspection",
  "remedy_approved",
  "closed",
  "rejected",
] as const;

export default function ReturnStatusControl({ id, current }: { id: string; current: string }) {
  const router = useRouter();
  const [status, setStatus] = useState(current);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);

  async function save() {
    setBusy(true);
    setMessage("");
    setIsError(false);
    try {
      const db = createClient();
      const { error } = await db
        .from("return_requests")
        .update({ status, updated_at: new Date().toISOString() })
        .eq("id", id);
      if (error) throw error;
      setMessage("Saved.");
      router.refresh();
    } catch (err: unknown) {
      setIsError(true);
      setMessage(getErrorMessage(err, "Could not update status."));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2 mt-2">
      <select
        aria-label="Return case status"
        value={status}
        onChange={(e) => setStatus(e.target.value)}
        className="border border-stone-300 rounded-lg px-2.5 py-1.5 text-xs bg-white"
      >
        {RETURN_STATUSES.map((item) => (
          <option key={item} value={item}>
            {formatStatusLabel(item)}
          </option>
        ))}
      </select>
      <button
        type="button"
        disabled={busy || status === current}
        onClick={save}
        className="rounded-full bg-ink text-white px-3 py-1.5 text-xs font-bold disabled:opacity-45"
      >
        {busy ? "Saving…" : "Update"}
      </button>
      {message && (
        <span role="status" className={`text-xs ${isError ? "text-red-700" : "text-emerald-800"}`}>
          {message}
        </span>
      )}
    </div>
  );
}
