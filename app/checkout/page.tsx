import Link from "next/link";
import CheckoutView from "@/components/CheckoutView";

export const metadata = {
  title: "Checkout review",
  description: "Review your order summary and check delivery availability before payment.",
};

export default function CheckoutPage() {
  return (
    <main className="container py-8 sm:py-10 min-h-screen">
      <Link href="/cart" className="text-leaf text-sm font-bold hover:underline">
        ← Back to cart
      </Link>
      <p className="eyebrow mt-6">Secure checkout</p>
      <h1 className="text-3xl sm:text-4xl font-black mt-1">Review and pay</h1>
      <CheckoutView />
    </main>
  );
}
