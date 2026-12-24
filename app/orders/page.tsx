import Link from "next/link";
import { redirect } from "next/navigation";
import { createOptionalClient } from "@/lib/supabase/server";
import { formatZar } from "@/lib/pricing";
import { formatStatusLabel, statusBadgeClass, type OrderRow } from "@/lib/types";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Your orders",
};

export default async function OrdersPage() {
  const db = await createOptionalClient();
  if (!db) redirect("/login?next=/orders");

  const {
    data: { user },
  } = await db.auth.getUser();
  if (!user) redirect("/login?next=/orders");

  const { data } = await db
    .from("orders")
    .select(
      "id,order_number,status,subtotal_cents,delivery_total_cents,total_cents,created_at,order_items(id,product_title_snapshot,quantity,customer_unit_price_cents)"
    )
    .eq("customer_id", user.id)
    .order("created_at", { ascending: false });

  const orders = (data as OrderRow[] | null) ?? [];

  return (
    <main className="container py-8 sm:py-10 min-h-screen max-w-4xl">
      <Link href="/account" className="text-leaf text-sm font-bold hover:underline">
        ← Account
      </Link>
      <p className="eyebrow mt-6">Order history</p>
      <h1 className="text-3xl sm:text-4xl font-black mt-1">Your orders</h1>

      <div className="grid gap-4 mt-6">
        {orders.map((order) => (
          <section className="soft-card p-5 sm:p-6" key={order.id}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-black text-lg">Order {order.order_number}</h2>
                <p className="text-xs text-stone-500 mt-0.5">
                  {new Date(order.created_at).toLocaleString("en-ZA")}
                </p>
              </div>
              <span className={`badge ${statusBadgeClass(order.status)}`}>
                {formatStatusLabel(order.status)}
              </span>
            </div>

            <div className="divide-y divide-stone-200 mt-4">
              {(order.order_items ?? []).map((item) => (
                <div key={item.id} className="py-2.5 flex justify-between gap-3 text-sm">
                  <span>
                    {item.product_title_snapshot} × {item.quantity}
                  </span>
                  <span className="font-semibold shrink-0">
                    {formatZar(item.customer_unit_price_cents * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <dl className="border-t border-stone-200 mt-3 pt-3 space-y-1 text-sm">
              <div className="flex justify-between gap-2 text-stone-600">
                <dt>Subtotal</dt>
                <dd>{formatZar(order.subtotal_cents)}</dd>
              </div>
              <div className="flex justify-between gap-2 text-stone-600">
                <dt>Delivery</dt>
                <dd>{formatZar(order.delivery_total_cents)}</dd>
              </div>
              <div className="flex justify-between gap-2 font-black text-base pt-1">
                <dt>Total</dt>
                <dd>{formatZar(order.total_cents)}</dd>
              </div>
            </dl>
          </section>
        ))}

        {orders.length === 0 && (
          <div className="soft-card p-8 text-center">
            <h2 className="font-black text-lg">You have no orders yet</h2>
            <p className="text-sm text-stone-600 mt-2">
              Once online payments are activated, your confirmed orders and tracking updates will appear here.
            </p>
            <Link href="/products" className="btn-leaf mt-5">
              Browse products
            </Link>
          </div>
        )}
      </div>
    </main>
  );
}
