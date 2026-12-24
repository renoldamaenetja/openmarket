import Link from "next/link";
import CartView from "@/components/CartView";

export const metadata = {
  title: "Your cart",
  description: "Review your selected OPENMARKET items and check delivery availability.",
};

export default function CartPage() {
  return (
    <main className="container py-8 sm:py-10 min-h-screen">
      <Link href="/products" className="text-leaf text-sm font-bold hover:underline">
        ← Continue shopping
      </Link>
      <div className="eyebrow mt-6">Shopping bag</div>
      <h1 className="text-3xl sm:text-4xl font-black mt-1 mb-6">Your cart</h1>
      <CartView />
    </main>
  );
}
