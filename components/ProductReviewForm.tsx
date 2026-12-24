"use client";

import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";
import { getErrorMessage } from "@/lib/types";

export default function ProductReviewForm({
  productId,
  isLiveProduct,
}: {
  productId: string;
  isLiveProduct: boolean;
}) {
  const [rating, setRating] = useState(5);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const submitLock = useRef(false);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);

  if (!isLiveProduct) {
    return (
      <p className="text-sm text-stone-500">
        Reviews can be submitted once approved supplier listings are active.
      </p>
    );
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitLock.current) return;
    submitLock.current = true;
    setBusy(true);
    setMessage("");
    setIsError(false);
    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        setIsError(true);
        setMessage("Please sign in before submitting a review.");
        return;
      }
      const { error } = await supabase.from("reviews").insert({
        product_id: productId,
        customer_id: user.id,
        rating,
        review_text: text.trim() || null,
        status: "pending",
      });
      if (error) throw error;
      setText("");
      setRating(5);
      setMessage("Thank you! Your review has been submitted for moderation.");
    } catch (err: unknown) {
      setIsError(true);
      setMessage(getErrorMessage(err, "Could not submit your review. Please try again."));
    } finally {
      submitLock.current = false;
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="soft-card p-5 grid gap-3">
      <h3 className="font-black text-base">Write a review</h3>
      <label className="text-sm font-semibold">
        Rating
        <select
          value={rating}
          onChange={(e) => setRating(Number(e.target.value))}
          className="input-field mt-1"
        >
          <option value={5}>5 — Excellent</option>
          <option value={4}>4 — Good</option>
          <option value={3}>3 — Fair</option>
          <option value={2}>2 — Poor</option>
          <option value={1}>1 — Very poor</option>
        </select>
      </label>
      <label className="text-sm font-semibold">
        Your review
        <textarea
          rows={3}
          maxLength={1000}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Share honest feedback about this product."
          className="input-field mt-1"
        />
      </label>
      <button type="submit" disabled={busy} className="btn-primary w-full sm:w-auto sm:justify-self-start">
        {busy ? "Submitting…" : "Submit review"}
      </button>
      {message && (
        <p role="status" className={`text-sm ${isError ? "text-red-700" : "text-emerald-800"}`}>
          {message}{" "}
          {message.includes("sign in") && (
            <Link href="/login" className="underline font-bold">
              Sign in →
            </Link>
          )}
        </p>
      )}
    </form>
  );
}
