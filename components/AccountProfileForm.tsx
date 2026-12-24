"use client";

import { useRef, useState, type FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";
import { SOUTH_AFRICAN_PROVINCES, getErrorMessage } from "@/lib/types";

interface AccountProfileFormProps {
  userId: string;
  initialDisplayName: string;
  initialPhone: string;
  initialProvince: string;
}

export default function AccountProfileForm({
  userId,
  initialDisplayName,
  initialPhone,
  initialProvince,
}: AccountProfileFormProps) {
  const [displayName, setDisplayName] = useState(initialDisplayName);
  const [phone, setPhone] = useState(initialPhone);
  const [province, setProvince] = useState(initialProvince);
  const [busy, setBusy] = useState(false);
  const submitLock = useRef(false);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitLock.current) return;
    submitLock.current = true;
    setBusy(true);
    setMessage("");
    setIsError(false);
    try {
      const supabase = createClient();
      const { error } = await supabase.from("profiles").upsert(
        {
          id: userId,
          display_name: displayName.trim() || null,
          phone: phone.trim() || null,
          province: province || null,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "id" }
      );
      if (error) throw error;
      setMessage("Profile saved.");
    } catch (err: unknown) {
      setIsError(true);
      setMessage(getErrorMessage(err, "Could not update profile. Please try again."));
    } finally {
      submitLock.current = false;
      setBusy(false);
    }
  }

  return (
    <form onSubmit={save} className="grid sm:grid-cols-2 gap-4 mt-5">
      <label className="text-sm font-semibold sm:col-span-2">
        Display name
        <input
          maxLength={100}
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
          className="input-field mt-1"
          placeholder="Your full name"
        />
      </label>
      <label className="text-sm font-semibold">
        Phone number
        <input
          type="tel"
          maxLength={30}
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          className="input-field mt-1"
          placeholder="+27…"
        />
      </label>
      <label className="text-sm font-semibold">
        Province
        <select
          value={province}
          onChange={(e) => setProvince(e.target.value)}
          className="input-field mt-1"
        >
          <option value="">Choose province</option>
          {SOUTH_AFRICAN_PROVINCES.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </label>
      <div className="sm:col-span-2 flex flex-wrap items-center gap-3">
        <button type="submit" disabled={busy} className="btn-primary">
          {busy ? "Saving…" : "Save profile"}
        </button>
        {message && (
          <p role="status" className={`text-sm ${isError ? "text-red-700" : "text-emerald-800"}`}>
            {message}
          </p>
        )}
      </div>
    </form>
  );
}
