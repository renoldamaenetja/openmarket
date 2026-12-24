"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Unhandled route error:", error);
  }, [error]);

  return (
    <main className="container py-16 min-h-[60vh] flex items-center justify-center">
      <div className="soft-card p-8 max-w-lg text-center">
        <p className="eyebrow">Unexpected error</p>
        <h1 className="text-3xl font-black mt-2">Something went wrong</h1>
        <p className="text-sm text-stone-600 mt-3 leading-6">
          We could not load this page right now. No payment was taken. Please try again or return to the storefront.
        </p>
        <div className="flex flex-wrap justify-center gap-3 mt-6">
          <button type="button" onClick={reset} className="btn-primary">
            Try again
          </button>
          <Link href="/" className="btn-secondary">
            Go home
          </Link>
        </div>
      </div>
    </main>
  );
}
