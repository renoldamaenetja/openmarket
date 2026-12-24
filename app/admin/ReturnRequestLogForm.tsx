"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";
import { getErrorMessage } from "@/lib/types";

export default function ReturnRequestLogForm() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setMessage("");
    setIsError(false);
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    try {
      const db = createClient();
      const { error } = await db.from("return_requests").insert({
        order_reference: String(form.get("order_reference") || "").trim(),
        customer_contact: String(form.get("customer_contact") || "").trim() || null,
        product_title: String(form.get("product_title") || "").trim() || null,
        issue_type: String(form.get("issue_type") || "other"),
        description: String(form.get("description") || "").trim(),
        evidence_received: form.get("evidence_received") === "on",
      });
      if (error) throw error;
      formElement.reset();
      setMessage("Return request logged.");
      router.refresh();
    } catch (err: unknown) {
      setIsError(true);
      setMessage(getErrorMessage(err, "Could not log return request."));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="rounded-xl border border-stone-200 p-4 mt-4 grid sm:grid-cols-2 gap-3">
      <h3 className="sm:col-span-2 font-bold text-sm">Log a WhatsApp return request</h3>
      <label className="text-xs font-bold">
        Order reference
        <input name="order_reference" required maxLength={100} className="input-field mt-1 py-2" />
      </label>
      <label className="text-xs font-bold">
        Customer contact (optional)
        <input name="customer_contact" maxLength={160} className="input-field mt-1 py-2" />
      </label>
      <label className="text-xs font-bold">
        Product
        <input name="product_title" maxLength={160} className="input-field mt-1 py-2" />
      </label>
      <label className="text-xs font-bold">
        Issue type
        <select name="issue_type" className="input-field mt-1 py-2">
          <option value="damaged">Damaged</option>
          <option value="defective">Defective</option>
          <option value="wrong_item">Wrong item</option>
          <option value="missing_item">Missing item</option>
          <option value="change_of_mind">Change of mind</option>
          <option value="other">Other</option>
        </select>
      </label>
      <label className="sm:col-span-2 text-xs font-bold">
        Complaint summary
        <textarea name="description" required maxLength={3000} rows={3} className="input-field mt-1 py-2" />
      </label>
      <label className="sm:col-span-2 flex items-center gap-2 text-xs">
        <input type="checkbox" name="evidence_received" className="h-4 w-4" />
        Customer supplied photo/video evidence through WhatsApp
      </label>
      <button type="submit" disabled={busy} className="sm:col-span-2 btn-primary py-2">
        {busy ? "Saving…" : "Log return request"}
      </button>
      {message && (
        <p role="status" className={`sm:col-span-2 text-xs ${isError ? "text-red-700" : "text-emerald-800"}`}>
          {message}
        </p>
      )}
    </form>
  );
}
