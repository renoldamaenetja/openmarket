"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { ShieldAlert, ShieldCheck } from "lucide-react";

const LEGACY_KEY_STORAGE = "openmarket-payment-idempotency";
const ATTEMPT_STORAGE = "openmarket-payment-attempt-v2";
const REQUEST_TIMEOUT_MS = 15_000;

interface StoredAttempt {
  key: string;
  fingerprint: string;
  uncertain: boolean;
}

interface CheckoutApiResponse {
  error?: string;
  code?: string;
  noChargeTaken?: boolean;
  checkoutUrl?: string;
}

function readStoredAttempt(): StoredAttempt | null {
  try {
    const raw = window.sessionStorage.getItem(ATTEMPT_STORAGE);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StoredAttempt>;
    if (typeof parsed.key === "string" && typeof parsed.fingerprint === "string") {
      return {
        key: parsed.key,
        fingerprint: parsed.fingerprint,
        uncertain: Boolean(parsed.uncertain),
      };
    }
    return null;
  } catch {
    return null;
  }
}

function writeStoredAttempt(attempt: StoredAttempt): void {
  try {
    window.sessionStorage.setItem(ATTEMPT_STORAGE, JSON.stringify(attempt));
    window.sessionStorage.setItem(LEGACY_KEY_STORAGE, attempt.key);
  } catch {
    // Ignore storage errors safely.
  }
}

export default function ProtectedPaymentButton({
  cartFingerprint = "default",
}: {
  cartFingerprint?: string;
}) {
  const inFlight = useRef(false);
  const [busy, setBusy] = useState(false);
  const [uncertain, setUncertain] = useState(false);
  const [needsLogin, setNeedsLogin] = useState(false);
  const [attemptRef, setAttemptRef] = useState<string>("");
  const [message, setMessage] = useState("Payment processing is not enabled yet.");

  async function startPayment() {
    if (inFlight.current || uncertain) return;
    inFlight.current = true;
    setBusy(true);
    setNeedsLogin(false);
    setMessage("Checking payment availability…");

    const existing = readStoredAttempt();
    const shouldReuseKey =
      existing && (existing.uncertain || existing.fingerprint === cartFingerprint);
    const key = shouldReuseKey ? existing.key : crypto.randomUUID();
    setAttemptRef(key.slice(0, 8).toUpperCase());

    // Mark as uncertain BEFORE sending the network request so even a browser crash or tab reload
    // preserves the exact idempotency key and avoids creating a duplicate payment attempt.
    writeStoredAttempt({ key, fingerprint: cartFingerprint, uncertain: true });

    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Idempotency-Key": key },
        body: JSON.stringify({ intent: "create_checkout", cartFingerprint }),
        signal: controller.signal,
      });

      const result = (await response.json().catch(() => ({}))) as CheckoutApiResponse;

      if (!response.ok) {
        const explicitlyUncharged =
          result.noChargeTaken === true ||
          response.status === 400 ||
          response.status === 401 ||
          response.status === 403 ||
          response.status === 503;

        if (explicitlyUncharged) {
          writeStoredAttempt({ key, fingerprint: cartFingerprint, uncertain: false });
          setNeedsLogin(response.status === 401);
          setMessage(result.error || "Checkout is not available yet. No payment was taken.");
        } else {
          setUncertain(true);
          setMessage(
            "We could not confirm your payment status. Please check My Orders before trying again. No second request was sent."
          );
        }
        return;
      }

      if (result.checkoutUrl) {
        window.location.assign(result.checkoutUrl);
      } else {
        setUncertain(true);
        setMessage("We could not open checkout. No second payment attempt was made.");
      }
    } catch {
      setUncertain(true);
      setMessage(
        "The request timed out or lost connection. Please check My Orders before retrying — no duplicate request was sent."
      );
    } finally {
      window.clearTimeout(timer);
      setBusy(false);
      inFlight.current = false;
    }
  }

  return (
    <div className="grid gap-3">
      <button
        type="button"
        onClick={startPayment}
        disabled={busy || uncertain}
        aria-disabled={busy || uncertain}
        aria-busy={busy}
        className="btn-primary w-full"
      >
        {busy ? "Processing…" : uncertain ? "Payment check required" : "Continue to secure payment"}
      </button>

      <div
        role="status"
        aria-live="polite"
        className={`rounded-xl border p-3.5 text-sm leading-6 ${
          uncertain
            ? "border-amber-300 bg-amber-50 text-amber-950"
            : "border-stone-200 bg-stone-50 text-stone-700"
        }`}
      >
        <p className="flex items-start gap-2">
          {uncertain ? (
            <ShieldAlert size={16} className="shrink-0 mt-1 text-amber-700" />
          ) : (
            <ShieldCheck size={16} className="shrink-0 mt-1 text-leaf" />
          )}
          <span>{message}</span>
        </p>
        {attemptRef && (
          <p className="text-[11px] font-mono opacity-80 mt-2">
            Attempt reference: {attemptRef}
          </p>
        )}
        {needsLogin && (
          <Link href="/login?next=/checkout" className="inline-block mt-2 text-xs font-bold text-leaf underline">
            Sign in to continue →
          </Link>
        )}
        {uncertain && (
          <div className="flex flex-wrap gap-3 mt-3">
            <Link href="/orders" className="text-xs font-bold underline">
              Check my orders →
            </Link>
            <Link href="/contact" className="text-xs font-bold underline">
              Contact support
            </Link>
          </div>
        )}
      </div>

      <p className="text-xs text-stone-500 leading-5">
        For your protection, repeated taps share the same payment-attempt reference. If a payment result is
        uncertain, check your order status before retrying.
      </p>
    </div>
  );
}
