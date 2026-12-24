import Link from "next/link";

export default function NotFound() {
  return (
    <main className="container py-16 min-h-[60vh] flex items-center justify-center">
      <div className="soft-card p-8 max-w-lg text-center">
        <p className="eyebrow">404 · Page not found</p>
        <h1 className="text-3xl font-black mt-2">We couldn&apos;t find that page</h1>
        <p className="text-sm text-stone-600 mt-3 leading-6">
          The product or page you were looking for may have moved or is no longer available.
        </p>
        <div className="flex flex-wrap justify-center gap-3 mt-6">
          <Link href="/products" className="btn-leaf">
            Browse products
          </Link>
          <Link href="/" className="btn-secondary">
            Back to home
          </Link>
        </div>
      </div>
    </main>
  );
}
