import Link from "next/link";
import { redirect } from "next/navigation";
import { createOptionalClient } from "@/lib/supabase/server";
import { formatZar } from "@/lib/pricing";
import {
  formatStatusLabel,
  statusBadgeClass,
  type CustomerRequestRow,
  type FulfilmentRow,
  type LastCallSlot,
  type SupplierOfferRow,
  type SupplierProductRow,
  type UnsoldStockOffer,
} from "@/lib/types";
import FulfilmentAction from "./FulfilmentAction";
import OfferForm from "./OfferForm";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Supplier dashboard",
};

export default async function SupplierDashboard() {
  const db = await createOptionalClient();
  if (!db) redirect("/login?next=/supplier/dashboard");

  const {
    data: { user },
  } = await db.auth.getUser();
  if (!user) redirect("/login?next=/supplier/dashboard");

  const { data: supplier } = await db
    .from("suppliers")
    .select("id,business_name,status,province,town")
    .eq("owner_user_id", user.id)
    .maybeSingle();

  if (!supplier) redirect("/supplier");

  const approved = supplier.status === "approved";
  const { data: weeklySalesData } = await db
    .from("supplier_weekly_sales_statement")
    .select("week_start,week_end,order_id,order_number,paid_at,product_title_snapshot,quantity,base_unit_price_cents,supplier_amount_cents,openmarket_markup_cents,customer_product_total_cents,order_delivery_fee_cents,order_customer_total_cents")
    .eq("supplier_id", supplier.id)
    .order("paid_at", { ascending: false })
    .limit(200);
  const weeklySales = weeklySalesData ?? [];
  const weeklyTotals = weeklySales.reduce((totals, line) => {
    const key = line.week_start;
    const current = totals[key] ?? { supplier: 0, markup: 0, customer: 0, units: 0, delivery: 0, orderIds: [] as string[] };
    current.supplier += Number(line.supplier_amount_cents);
    current.markup += Number(line.openmarket_markup_cents);
    current.customer += Number(line.customer_product_total_cents);
    current.units += Number(line.quantity);
    current.delivery = current.delivery ?? 0;
    if (!current.orderIds.includes(line.order_id)) {
      current.delivery += Number(line.order_delivery_fee_cents ?? 0);
      current.orderIds.push(line.order_id);
    }
    totals[key] = current;
    return totals;
  }, {} as Record<string, { supplier: number; markup: number; customer: number; units: number; delivery: number; orderIds: string[] }>);

  const [
    { data: productsData },
    { data: fulfilmentsData },
    { data: slotsData },
    { data: offersData },
    { data: clearanceData },
    { data: requestsData },
  ] = await Promise.all([
    db
      .from("products")
      .select("id,title,base_price_cents,stock_quantity,status")
      .eq("supplier_id", supplier.id)
      .order("created_at", { ascending: false })
      .limit(50),
    db
      .from("fulfilments")
      .select("id,order_id,status,tracking_reference,carrier,created_at")
      .eq("supplier_id", supplier.id)
      .order("created_at", { ascending: false })
      .limit(30),
    db
      .from("lastcall_slots")
      .select("id,service_title,starts_at,ends_at,price_cents,capacity,status")
      .eq("supplier_id", supplier.id)
      .order("starts_at", { ascending: true })
      .limit(30),
    db
      .from("supplier_offers")
      .select("id,request_id,message,price_cents,status,created_at")
      .eq("supplier_id", supplier.id)
      .order("created_at", { ascending: false })
      .limit(20),
    db
      .from("unsold_stock")
      .select("id,title,original_price_cents,clearance_price_cents,quantity,ends_at,status")
      .eq("supplier_id", supplier.id)
      .order("created_at", { ascending: false })
      .limit(20),
    db
      .from("customer_requests")
      .select("id,title,description,category,budget_cents,province,town,status,created_at")
      .eq("status", "open")
      .order("created_at", { ascending: false })
      .limit(10),
  ]);

  const products = (productsData as SupplierProductRow[] | null) ?? [];
  const fulfilments = (fulfilmentsData as FulfilmentRow[] | null) ?? [];
  const slots = (slotsData as LastCallSlot[] | null) ?? [];
  const offers = (offersData as SupplierOfferRow[] | null) ?? [];
  const clearance = (clearanceData as UnsoldStockOffer[] | null) ?? [];
  const openRequests = (requestsData as CustomerRequestRow[] | null) ?? [];

  return (
    <main className="container min-h-screen py-8 sm:py-10">
      <Link href="/" className="text-leaf text-sm font-bold hover:underline">
        ← Storefront
      </Link>
      <div className="flex flex-wrap items-start justify-between gap-4 mt-6">
        <div>
          <p className="eyebrow">Supplier workspace</p>
          <h1 className="text-3xl sm:text-4xl font-black mt-1">{supplier.business_name}</h1>
          <p className="mt-2 text-sm text-stone-600">
            {[supplier.town, supplier.province].filter(Boolean).join(", ") || "Location not set"} ·{" "}
            {approved
              ? "Your supplier workspace is active."
              : "Your products cannot be published until your application is approved."}
          </p>
        </div>
        <span className={`badge ${statusBadgeClass(supplier.status)}`}>
          {formatStatusLabel(supplier.status)}
        </span>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mt-7">
        {[
          { label: "Products", count: products.length },
          { label: "Fulfilments", count: fulfilments.length },
          { label: "LASTCALL slots", count: slots.length },
          { label: "Clearance offers", count: clearance.length },
        ].map((metric) => (
          <section className="soft-card p-5" key={metric.label}>
            <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">{metric.label}</p>
            <p className="text-3xl font-black mt-2 text-ink">{metric.count}</p>
          </section>
        ))}
      </div>

      <section className="soft-card p-5 sm:p-6 mt-6">
        <div className="eyebrow">Supplier settlement</div>
        <h2 className="font-black text-xl mt-1">Weekly payments and sales statements</h2>
        <p className="text-sm text-stone-600 mt-2 leading-6">
          Supplier payments are scheduled weekly. Each statement separates your supplier amount from OPENMARKET&apos;s 12.5% markup and lists every paid product sale, quantity, order reference and total. Delivery fees are shown separately and are not included in the 12.5% product markup or supplier product amount. A statement is a sales record; a payment is only marked paid after the transfer is actually completed.
        </p>
        <div className="mt-4 space-y-4">
          {Object.entries(weeklyTotals).map(([week, totals]) => (
            <div key={week} className="rounded-xl border border-stone-200 p-4">
              <div className="flex justify-between gap-2 flex-wrap">
                <b>Week starting {new Date(week + "T12:00:00").toLocaleDateString("en-ZA")}</b>
                <span className="text-xs text-stone-500">{totals.units} units sold</span>
              </div>
              <dl className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-3 text-sm">
                <div><dt className="text-stone-500 text-xs">Supplier amount</dt><dd className="font-bold">{formatZar(totals.supplier)}</dd></div>
                <div><dt className="text-stone-500 text-xs">OPENMARKET markup</dt><dd className="font-bold">{formatZar(totals.markup)}</dd></div>
                <div><dt className="text-stone-500 text-xs">Product sales total</dt><dd className="font-bold">{formatZar(totals.customer)}</dd></div>
                <div><dt className="text-stone-500 text-xs">Delivery fees (separate)</dt><dd className="font-bold">{formatZar(totals.delivery)}</dd></div>
              </dl>
              <div className="mt-3 border-t border-stone-200 pt-2 space-y-2">
                {weeklySales.filter(line => line.week_start === week).map((line, index) => (
                  <div key={line.order_number + "-" + index} className="text-xs flex flex-wrap justify-between gap-2">
                    <span>{line.product_title_snapshot} × {line.quantity} · Order {line.order_number}</span>
                    <span className="font-semibold">Supplier {formatZar(line.supplier_amount_cents)} · Markup {formatZar(line.openmarket_markup_cents)}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
          {weeklySales.length === 0 && <p className="text-sm text-stone-500">Your paid product sales will appear here as itemised weekly statements.</p>}
        </div>
        <Link href="/supplier/termination" className="inline-block mt-3 text-leaf font-bold text-sm hover:underline">
          Supplier termination information →
        </Link>
      </section>

      <div className="grid lg:grid-cols-2 gap-6 mt-6">
        <section className="soft-card p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-black text-xl">Your products</h2>
              <p className="text-xs text-stone-500 mt-0.5">New listings enter moderation before publication.</p>
            </div>
            <Link className="btn-leaf py-2 px-4 text-xs" href="/supplier/products">
              Manage products
            </Link>
          </div>
          <div className="divide-y divide-stone-200 mt-4">
            {products.map((product) => (
              <div key={product.id} className="py-3 flex justify-between items-center gap-3">
                <div className="min-w-0">
                  <b className="text-sm block truncate">{product.title}</b>
                  <p className="text-xs text-stone-500 mt-0.5">
                    {formatStatusLabel(product.status)} · {product.stock_quantity} in stock
                  </p>
                </div>
                <span className="font-bold text-sm shrink-0">{formatZar(product.base_price_cents)}</span>
              </div>
            ))}
            {products.length === 0 && (
              <p className="py-4 text-sm text-stone-500">No products listed yet.</p>
            )}
          </div>
        </section>

        <section className="soft-card p-5 sm:p-6">
          <h2 className="font-black text-xl">Fulfilment queue</h2>
          <p className="text-xs text-stone-500 mt-0.5">Update status and tracking as you prepare orders.</p>
          <div className="divide-y divide-stone-200 mt-4">
            {fulfilments.map((fulfilment) => (
              <div key={fulfilment.id} className="py-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <b className="text-sm">Order {fulfilment.order_id.slice(0, 8)}</b>
                  <span className={`badge ${statusBadgeClass(fulfilment.status)}`}>
                    {formatStatusLabel(fulfilment.status)}
                  </span>
                </div>
                {(fulfilment.carrier || fulfilment.tracking_reference) && (
                  <p className="text-xs text-stone-600 mt-1">
                    {[fulfilment.carrier, fulfilment.tracking_reference].filter(Boolean).join(" · ")}
                  </p>
                )}
                <FulfilmentAction id={fulfilment.id} currentStatus={fulfilment.status} enabled={approved} />
              </div>
            ))}
            {fulfilments.length === 0 && (
              <p className="py-4 text-sm text-stone-500">No fulfilments assigned yet.</p>
            )}
          </div>
        </section>

        <section className="soft-card p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-black text-xl">LASTCALL appointments</h2>
            <Link className="btn-secondary py-2 px-4 text-xs" href="/supplier/lastcall">
              Manage slots
            </Link>
          </div>
          <div className="divide-y divide-stone-200 mt-4">
            {slots.map((slot) => (
              <div className="py-2.5 flex justify-between gap-3 text-sm" key={slot.id}>
                <div className="min-w-0">
                  <b className="truncate block">{slot.service_title}</b>
                  <p className="text-xs text-stone-500">
                    {new Date(slot.starts_at).toLocaleString("en-ZA")} · {slot.status}
                  </p>
                </div>
                <span className="font-semibold shrink-0">{formatZar(slot.price_cents)}</span>
              </div>
            ))}
            {slots.length === 0 && (
              <p className="py-4 text-sm text-stone-500">No appointments published yet.</p>
            )}
          </div>
        </section>

        <section className="soft-card p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-black text-xl">UNSOLD STOCK clearance</h2>
            <Link className="btn-secondary py-2 px-4 text-xs" href="/supplier/unsold-stock">
              Manage clearance
            </Link>
          </div>
          <div className="divide-y divide-stone-200 mt-4">
            {clearance.map((item) => (
              <div className="py-2.5 flex justify-between gap-3 text-sm" key={item.id}>
                <div className="min-w-0">
                  <b className="truncate block">{item.title}</b>
                  <p className="text-xs text-stone-500">
                    {item.quantity} units · {item.status}
                  </p>
                </div>
                <span className="font-semibold shrink-0">{formatZar(item.clearance_price_cents)}</span>
              </div>
            ))}
            {clearance.length === 0 && (
              <p className="py-4 text-sm text-stone-500">No clearance offers listed yet.</p>
            )}
          </div>
        </section>
      </div>

      <section className="soft-card p-5 sm:p-6 mt-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-black text-xl">Respond to customer requests</h2>
            <p className="text-xs text-stone-500 mt-0.5">
              Recent offers sent: <strong>{offers.length}</strong>
            </p>
          </div>
          <Link href="/requests" className="text-sm font-bold text-leaf hover:underline">
            View public requests →
          </Link>
        </div>
        <OfferForm requests={openRequests} enabled={approved} />
        {offers.length > 0 && (
          <div className="border-t border-stone-200 mt-5 pt-4">
            <h3 className="font-bold text-sm text-stone-700 mb-2">Your sent offers</h3>
            <div className="divide-y divide-stone-200">
              {offers.map((offer) => (
                <div className="py-2 flex flex-wrap justify-between gap-2 text-xs" key={offer.id}>
                  <span className="text-stone-700">{offer.message}</span>
                  <span className="font-bold shrink-0">
                    {formatZar(offer.price_cents)} · {offer.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    </main>
  );
}
