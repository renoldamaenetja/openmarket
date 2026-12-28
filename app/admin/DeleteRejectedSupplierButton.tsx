"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { getErrorMessage } from "@/lib/types";

export default function DeleteRejectedSupplierButton({
  endpoint,
  businessName,
}: {
  endpoint: string;
  businessName: string;
}) {
  const router = useRouter();
  const lock = useRef(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function remove() {
    if (lock.current) return;
    const confirmed = window.confirm(
      `Permanently delete rejected supplier "${businessName}"? This cannot be undone.`
    );
    if (!confirmed) return;

    lock.current = true;
    setBusy(true);
    setError("");
    try {
      const response = await fetch(endpoint, { method: "DELETE" });
      const data = (await response.json().catch(() => null)) as { error?: string } | null;
      if (!response.ok) throw new Error(data?.error || "Supplier deletion failed.");
      router.refresh();
    } catch (err: unknown) {
      setError(getErrorMessage(err, "Supplier deletion failed."));
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }

  return (
    <span className="inline-flex flex-wrap items-center gap-1.5">
      <button
        type="button"
        disabled={busy}
        onClick={remove}
        className="rounded-full border border-red-300 bg-white px-3 py-1 text-xs font-bold text-red-700 transition hover:bg-red-50 disabled:opacity-50"
      >
        {busy ? "Deleting…" : "Delete rejected supplier"}
      </button>
      {error && <span role="alert" className="text-[11px] text-red-700 break-words max-w-full">{error}</span>}
    </span>
  );
}
