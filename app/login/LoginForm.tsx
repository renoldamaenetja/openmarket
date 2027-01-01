"use client";

import { useRef, useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { getErrorMessage } from "@/lib/types";

type AuthMode = "login" | "signup" | "reset";

function safeRedirectTarget(raw: string | null): string {
  if (!raw) return "/account";
  return raw.startsWith("/") && !raw.startsWith("//") ? raw : "/account";
}

export default function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextUrl = safeRedirectTarget(searchParams.get("next"));
  const urlError = searchParams.get("error");

  const [mode, setMode] = useState<AuthMode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState(
    urlError === "confirmation"
      ? "The confirmation link could not be verified or has expired. Please try signing in or request a new link."
      : urlError === "config"
        ? "Authentication service is not configured yet in this local environment."
        : ""
  );
  const [isError, setIsError] = useState(Boolean(urlError));
  const [busy, setBusy] = useState(false);
  const submitLock = useRef(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitLock.current) return;
    submitLock.current = true;
    setBusy(true);
    setMessage("");
    setIsError(false);
    try {
      const supabase = createClient();
      if (mode === "login") {
        const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (error) throw error;
        router.push(nextUrl);
        router.refresh();
      } else if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            emailRedirectTo: `https://openmarkets.vercel.app/auth/callback?next=${encodeURIComponent(nextUrl)}`,
          },
        });
        if (error) throw error;
        if (data.session) {
          setMessage("Account created. You are signed in.");
          router.push(nextUrl);
          router.refresh();
        } else {
          setMessage("Account created. Check your email to confirm your address, then sign in.");
        }
      } else {
        const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
          redirectTo: "https://openmarkets.vercel.app/auth/callback?next=/account",
        });
        if (error) throw error;
        setMessage("If an account exists for that email, a password reset link has been sent.");
      }
    } catch (error: unknown) {
      setIsError(true);
      setMessage(getErrorMessage(error, "Something went wrong. Please try again."));
    } finally {
      submitLock.current = false;
      setBusy(false);
    }
  }

  return (
    <main className="min-h-[70vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md soft-card bg-white p-6 sm:p-9">
        <Link href="/" className="font-black text-2xl tracking-tight">
          OPEN<span className="text-leaf">MARKET</span>
          <span className="text-coral">.</span>
        </Link>

        <h1 className="text-2xl sm:text-3xl font-black mt-7">
          {mode === "login"
            ? "Welcome back"
            : mode === "signup"
              ? "Create your account"
              : "Reset your password"}
        </h1>
        <p className="text-sm text-stone-600 mt-2">
          {mode === "reset"
            ? "Enter your email address and we will send a password reset link."
            : nextUrl === "/account"
              ? "Sign in to access your account, orders and notifications."
              : "Your OPENMARKET account is securely managed by Supabase."}
        </p>

        <form onSubmit={submit} className="grid gap-4 mt-6">
          <label className="text-sm font-semibold">
            Email address
            <input
              required
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input-field mt-1.5"
              placeholder="you@example.com"
            />
          </label>

          {mode !== "reset" && (
            <label className="text-sm font-semibold">
              Password
              <input
                required
                minLength={8}
                type="password"
                autoComplete={mode === "login" ? "current-password" : "new-password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input-field mt-1.5"
              />
            </label>
          )}

          <button type="submit" disabled={busy} className="btn-leaf w-full">
            {busy
              ? "Please wait…"
              : mode === "login"
                ? "Sign in"
                : mode === "signup"
                  ? "Create account"
                  : "Send reset link"}
          </button>
        </form>

        {message && (
          <p
            role="status"
            aria-live="polite"
            className={`text-sm mt-4 rounded-xl border p-3 break-words ${
              isError
                ? "border-red-200 bg-red-50 text-red-800"
                : "border-emerald-200 bg-emerald-50 text-emerald-900"
            }`}
          >
            {message}
          </p>
        )}

        <div className="mt-6 space-y-2 text-sm text-stone-600">
          {mode === "login" && (
            <>
              <p>
                New to OPENMARKET?{" "}
                <button
                  type="button"
                  className="font-bold text-leaf underline"
                  onClick={() => {
                    setMode("signup");
                    setMessage("");
                  }}
                >
                  Create an account
                </button>
              </p>
              <p>
                <button
                  type="button"
                  className="text-xs font-semibold text-stone-500 hover:text-ink underline"
                  onClick={() => {
                    setMode("reset");
                    setMessage("");
                  }}
                >
                  Forgot your password?
                </button>
              </p>
            </>
          )}
          {mode === "signup" && (
            <p>
              Already have an account?{" "}
              <button
                type="button"
                className="font-bold text-leaf underline"
                onClick={() => {
                  setMode("login");
                  setMessage("");
                }}
              >
                Sign in
              </button>
            </p>
          )}
          {mode === "reset" && (
            <p>
              <button
                type="button"
                className="font-bold text-leaf underline"
                onClick={() => {
                  setMode("login");
                  setMessage("");
                }}
              >
                ← Back to sign in
              </button>
            </p>
          )}
        </div>

        <p className="text-xs text-stone-500 mt-5">
          Use a unique password. Never share your password or verification codes.
        </p>
      </div>
    </main>
  );
}
