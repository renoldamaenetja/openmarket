"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { getErrorMessage } from "@/lib/types";

export default function DeliveryZoneToggle({ id, active }: { id: string; active: boolean }) {
  const router = useRouter();
  const [enabled, setEnabled] = useState(active);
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
        .from("delivery_zones")
        .update({ is_active: enabled, updated_at: new Date().toISOString() })
        .eq("id", id);
      if (error) throw error;
      setMessage("Saved.");
      router.refresh();
    } catch (err: unknown) {
      setIsError(true);
      setMessage(getErrorMessage(err, "Could not update delivery zone."));
      setEnabled(active);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2 mt-2">
      <label className="text-xs flex items-center gap-2">
        <input
          type="checkbox"
          checked={enabled}
          onChange={(e) => setEnabled(e.target.checked)}
          className="h-4 w-4"
        />
        Active
      </label>
      <button
        type="button"
        disabled={busy || enabled === active}
        onClick={save}
        className="rounded-full bg-ink text-white px-3 py-1.5 text-xs font-bold disabled:opacity-45"
      >
        {busy ? "Saving…" : "Save"}
      </button>
      {message && (
        <span role="status" className={`text-xs ${isError ? "text-red-700" : "text-emerald-800"}`}>
          {message}
        </span>
      )}
    </div>
  );
}
