"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { getErrorMessage } from "@/lib/types";

export default function ModerationButton({
  endpoint,
  status,
  label,
  currentStatus,
}: {
  endpoint: string;
  status: string;
  label: string;
  currentStatus?: string;
}) {
  const router = useRouter();
  const lock = useRef(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const isCurrent = currentStatus === status;

  async function run() {
    if (lock.current || isCurrent) return;
    lock.current = true;
    setBusy(true);
    setError("");
    try {
      const response = await fetch(endpoint, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const data = (await response.json().catch(() => null)) as { error?: string } | null;
      if (!response.ok) throw new Error(data?.error || "Update failed.");
      router.refresh();
    } catch (err: unknown) {
      setError(getErrorMessage(err, "Update failed."));
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }

  return (
    <span className="inline-flex flex-wrap items-center gap-1.5">
      <button
        type="button"
        disabled={busy || isCurrent}
        onClick={run}
        className={`rounded-full border px-3 py-1 text-xs font-bold transition disabled:opacity-45 ${
          isCurrent
            ? "border-stone-200 bg-stone-100 text-stone-500 cursor-default"
            : "border-stone-300 bg-white text-ink hover:bg-stone-100"
        }`}
      >
        {busy ? "Saving…" : label}
      </button>
      {error && (
        <span role="alert" className="text-[11px] text-red-700 break-words max-w-full">
          {error}
        </span>
      )}
    </span>
  );
}
