import Link from "next/link";
import { redirect } from "next/navigation";
import { createOptionalClient } from "@/lib/supabase/server";
import { formatZar } from "@/lib/pricing";
import {
  formatStatusLabel,
  statusBadgeClass,
  type DeliveryZoneRow,
  type ReturnRequestRow,
} from "@/lib/types";
import DeliveryZoneForm from "./DeliveryZoneForm";
import DeliveryZoneToggle from "./DeliveryZoneToggle";
import ModerationButton from "./ModerationButton";
import DeleteRejectedSupplierButton from "./DeleteRejectedSupplierButton";
import ReturnRequestLogForm from "./ReturnRequestLogForm";
import ReturnStatusControl from "./ReturnStatusControl";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Admin operations",
};

interface AdminSupplierRow {
  id: string;
  business_name: string;
  contact_email: string | null;
  status: string;
  province: string | null;
  category: string | null;
  contact_phone?: string | null;
  whatsapp_number?: string | null;
  res?: string | null;
  created_at: string;
}

interface AdminProductRow {
  id: string;
  title: string;
  category: string;
  status: string;
  base_price_cents: number;
  created_at: string;
}

interface AdminOrderRow {
  id: string;
  order_number: string;
  status: string;
  total_cents: number;
  paid_at: string | null;
  created_at: string;
}
interface AdminOrderItemRow {
  id: string;
  order_id: string;
  product_title_snapshot: string;
  quantity: number;
  base_unit_price_cents: number;
  customer_unit_price_cents: number;
  commission_cents: number;
  markup_cents: number;
  supplier_payout_cents: number;
  created_at: string;
  suppliers: { business_name: string } | null;
  products: { title: string; description: string | null; category: string; sku: string | null } | null;
}

interface AdminReviewRow {
  id: string;
  rating: number;
  review_text: string | null;
  status: string;
  created_at: string;
}

interface LedgerRow {
  id: string;
  entry_type: string;
  amount_cents: number;
  currency: string;
  created_at: string;
}

interface WebhookEventRow {
  id: string;
  provider: string;
  event_type: string;
  status: string;
  created_at: string;
}

interface AuditLogRow {
  id: string;
  action: string;
  entity_type: string;
  created_at: string;
}

export default async function AdminPage() {
  const db = await createOptionalClient();
  if (!db) redirect("/login?next=/admin");

  const {
    data: { user },
  } = await db.auth.getUser();
  if (!user) redirect("/login?next=/admin");

  const { data: staff, error: roleError } = await db.rpc("current_user_is_staff");
  if (roleError || !staff) redirect("/");

  const [
    notificationsRes,
    suppliersRes,
    productsRes,
    ordersRes,
    orderItemsRes,
    reviewsRes,
    ledgerRes,
    eventsRes,
    auditRes,
    returnsRes,
    zonesRes,
    weeklySalesRes,
  ] = await Promise.all([
    db.from("notifications").select("id,title,body,read_at,created_at").eq("user_id", user.id).order("created_at", { ascending: false }).limit(50),
    db
      .from("suppliers")
      .select("id,business_name,contact_email,contact_phone,whatsapp_number,status,province,res,category,created_at")
      .order("created_at", { ascending: false })
      .limit(40),
    db
      .from("products")
      .select("id,title,category,status,base_price_cents,created_at")
      .order("created_at", { ascending: false })
      .limit(40),
    db
      .from("orders")
      .select("id,order_number,status,total_cents,paid_at,created_at")
      .order("created_at", { ascending: false })
      .limit(100),
    db
      .from("order_items")
      .select("id,order_id,product_title_snapshot,quantity,base_unit_price_cents,customer_unit_price_cents,commission_cents,supplier_payout_cents,created_at,suppliers(business_name),products(title,description,category,sku)")
      .order("created_at", { ascending: false })
      .limit(500),
    db
      .from("reviews")
      .select("id,rating,review_text,status,created_at")
      .order("created_at", { ascending: false })
      .limit(30),
    db
      .from("ledger_entries")
      .select("id,entry_type,amount_cents,currency,created_at")
      .order("created_at", { ascending: false })
      .limit(40),
    db
      .from("webhook_events")
      .select("id,provider,event_type,status,created_at")
      .order("created_at", { ascending: false })
      .limit(30),
    db
      .from("audit_logs")
      .select("id,action,entity_type,created_at")
      .order("created_at", { ascending: false })
      .limit(30),
    db
      .from("return_requests")
      .select("id,order_reference,product_title,issue_type,status,created_at")
      .order("created_at", { ascending: false })
      .limit(30),
    db
      .from("delivery_zones")
      .select("id,zone_name,town,province,fee_cents,is_active")
      .order("province", { ascending: true })
      .limit(100),
    db.from("supplier_weekly_sales_statement").select("supplier_id,supplier_name,week_start,week_end,order_number,product_title_snapshot,quantity,supplier_amount_cents,openmarket_markup_cents,customer_product_total_cents,paid_at").order("paid_at", { ascending: false }).limit(500),
  ]);

  const notifications = notificationsRes.data ?? [];
  const unreadNotifications = notifications.filter((item) => !item.read_at).length;
  const suppliers = (suppliersRes.data as AdminSupplierRow[] | null) ?? [];
  const products = (productsRes.data as AdminProductRow[] | null) ?? [];
  const orders = (ordersRes.data as AdminOrderRow[] | null) ?? [];
  const orderItems = (orderItemsRes.data as unknown as AdminOrderItemRow[] | null) ?? [];
  const soldUnits = orderItems.reduce((sum, item) => sum + item.quantity, 0);
  const paidOrderIds = new Set(orders.filter((order) => Boolean(order.paid_at)).map((order) => order.id));
  const paidSupplierPayoutCents = orderItems
    .filter((item) => paidOrderIds.has(item.order_id))
    .reduce((sum, item) => sum + item.supplier_payout_cents, 0);
  const reviews = (reviewsRes.data as AdminReviewRow[] | null) ?? [];
  const ledger = (ledgerRes.data as LedgerRow[] | null) ?? [];
  const events = (eventsRes.data as WebhookEventRow[] | null) ?? [];
  const audit = (auditRes.data as AuditLogRow[] | null) ?? [];
  const returnRequests = (returnsRes.data as ReturnRequestRow[] | null) ?? [];
  const deliveryZones = (zonesRes.data as DeliveryZoneRow[] | null) ?? [];
  const weeklySales = weeklySalesRes.data ?? [];
  const weeklySalesTotals = weeklySales.reduce((totals, line) => {
    totals.supplier += Number(line.supplier_amount_cents);
    totals.markup += Number(line.openmarket_markup_cents);
    totals.customer += Number(line.customer_product_total_cents);
    totals.units += Number(line.quantity);
    return totals;
  }, { supplier: 0, markup: 0, customer: 0, units: 0 });

  const pendingSuppliers = suppliers.filter((s) => s.status === "pending").length;
  const pendingProducts = products.filter((p) => p.status === "pending_review").length;
  const pendingReviews = reviews.filter((r) => r.status === "pending").length;
  const activeZones = deliveryZones.filter((z) => z.is_active).length;

  return (
    <main className="container py-8 sm:py-10 min-h-screen">
      <Link href="/" className="text-leaf text-sm font-bold hover:underline">
        ← Storefront
      </Link>
      <div className="flex flex-wrap items-start justify-between gap-4 mt-6">
        <div>
          <p className="eyebrow">Restricted workspace</p>
          <h1 className="text-3xl sm:text-4xl font-black mt-1">OPENMARKET operations</h1>
          <p className="text-sm text-stone-600 mt-2">
            Staff access verified on the server. All moderation actions are logged to the audit trail.
          </p>
        </div>
        <div className="flex flex-wrap gap-2"><Link href="/admin/services" className="btn-secondary whitespace-nowrap">Manage services & pricing</Link><Link href="/admin/service-bookings" className="btn-secondary whitespace-nowrap">Service bookings</Link><Link href="/admin/products" className="btn-leaf whitespace-nowrap">
          + Add / manage products &amp; photos
        </Link></div>
      </div>

      <section className="soft-card p-5 mt-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-black text-xl">Activity notifications</h2>
          <span className="badge">{unreadNotifications} unread</span>
        </div>
        <p className="text-xs text-stone-500 mt-1">New supplier applications, customer requests and order records are saved here automatically.</p>
        <div className="divide-y divide-stone-200 mt-3">
          {notifications.map((item) => (
            <div className="py-3" key={item.id}>
              <div className="flex flex-wrap justify-between gap-2"><b className="text-sm">{item.title}</b><span className="text-xs text-stone-500">{new Date(item.created_at).toLocaleString("en-ZA")}</span></div>
              <p className="text-sm text-stone-600 mt-1">{item.body}</p>
            </div>
          ))}
          {notifications.length === 0 && <p className="text-sm text-stone-500 py-3">No new activity notifications.</p>}
        </div>
      </section>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mt-7">
        {[
          { label: "Pending suppliers", value: pendingSuppliers },
          { label: "Products in review", value: pendingProducts },
          { label: "Reviews in queue", value: pendingReviews },
          { label: "Active delivery zones", value: activeZones },
        ].map((metric) => (
          <section className="soft-card p-5" key={metric.label}>
            <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">{metric.label}</p>
            <p className="text-3xl font-black mt-2 text-ink">{metric.value}</p>
          </section>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6 mt-6">
        <section className="soft-card p-5 sm:p-6">
          <h2 className="font-black text-xl">Supplier applications</h2>
          <div className="divide-y divide-stone-200 mt-3">
            {suppliers.map((supplier) => (
              <div className="py-3.5" key={supplier.id}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <b className="text-sm">{supplier.business_name}</b>
                  <span className={`badge ${statusBadgeClass(supplier.status)}`}>
                    {formatStatusLabel(supplier.status)}
                  </span>
                </div>
                <p className="text-xs text-stone-500 mt-1">
                  {supplier.contact_email || "No email"} · {supplier.contact_phone || "No phone"} · WhatsApp: {supplier.whatsapp_number || "Not supplied"} · {supplier.category || "Category not supplied"} · {supplier.res || "Res not supplied"} · {supplier.province || "Province not supplied"}
                </p>
                <div className="flex flex-wrap gap-2 mt-2.5">
                  <ModerationButton
                    endpoint={`/api/admin/suppliers/${supplier.id}`}
                    status="approved"
                    currentStatus={supplier.status}
                    label="Approve"
                  />
                  <ModerationButton
                    endpoint={`/api/admin/suppliers/${supplier.id}`}
                    status="rejected"
                    currentStatus={supplier.status}
                    label="Reject"
                  />
                  <ModerationButton
                    endpoint={`/api/admin/suppliers/${supplier.id}`}
                    status="suspended"
                    currentStatus={supplier.status}
                    label="Suspend"
                  />
                  {supplier.status === "rejected" && (
                    <DeleteRejectedSupplierButton
                      endpoint={`/api/admin/suppliers/${supplier.id}`}
                      businessName={supplier.business_name}
                    />
                  )}
                </div>
              </div>
            ))}
            {suppliers.length === 0 && (
              <p className="text-sm text-stone-500 py-4">{suppliersRes.error ? `Could not load supplier applications: ${suppliersRes.error.message}` : "No supplier applications found."}</p>
            )}
          </div>
        </section>

        <section className="soft-card p-5 sm:p-6">
          <h2 className="font-black text-xl">Product moderation</h2>
          <div className="divide-y divide-stone-200 mt-3">
            {products.map((product) => (
              <div className="py-3.5" key={product.id}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <b className="text-sm">{product.title}</b>
                  <span className={`badge ${statusBadgeClass(product.status)}`}>
                    {formatStatusLabel(product.status)}
                  </span>
                </div>
                <p className="text-xs text-stone-500 mt-1">
                  {product.category} · Base {formatZar(product.base_price_cents)}
                </p>
                <div className="flex flex-wrap gap-2 mt-2.5">
                  <ModerationButton
                    endpoint={`/api/admin/products/${product.id}`}
                    status="active"
                    currentStatus={product.status}
                    label="Publish"
                  />
                  <ModerationButton
                    endpoint={`/api/admin/products/${product.id}`}
                    status="rejected"
                    currentStatus={product.status}
                    label="Reject"
                  />
                  <ModerationButton
                    endpoint={`/api/admin/products/${product.id}`}
                    status="archived"
                    currentStatus={product.status}
                    label="Archive"
                  />
                </div>
              </div>
            ))}
            {products.length === 0 && (
              <p className="text-sm text-stone-500 py-4">No products found.</p>
            )}
          </div>
        </section>

        <section className="soft-card p-5 sm:p-6">
          <h2 className="font-black text-xl">Customer return requests</h2>
          <p className="text-xs text-stone-500 mt-1">
            Log cases received through the official WhatsApp support channel.
          </p>
          <ReturnRequestLogForm />
          <div className="divide-y divide-stone-200 mt-3">
            {returnRequests.map((item) => (
              <div className="py-3 text-sm" key={item.id}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <b>{item.order_reference}</b>
                  <span className={`badge ${statusBadgeClass(item.status)}`}>
                    {formatStatusLabel(item.status)}
                  </span>
                </div>
                <p className="text-xs text-stone-500 mt-0.5">
                  {item.issue_type.replaceAll("_", " ")} · {item.product_title || "Product not specified"} ·{" "}
                  {new Date(item.created_at).toLocaleString("en-ZA")}
                </p>
                <ReturnStatusControl id={item.id} current={item.status} />
              </div>
            ))}
            {returnRequests.length === 0 && (
              <p className="text-sm text-stone-500 py-3">
                {returnsRes.error
                  ? "Return requests table is unavailable until the operations SQL migration is applied."
                  : "No return requests recorded yet."}
              </p>
            )}
          </div>
        </section>

        <section className="soft-card p-5 sm:p-6">
          <h2 className="font-black text-xl">Delivery zones</h2>
          <p className="text-xs text-stone-500 mt-1">
            Only activate areas and fees that OPENMARKET has verified.
          </p>
          <DeliveryZoneForm />
          <div className="divide-y divide-stone-200 mt-3">
            {deliveryZones.map((zone) => (
              <div className="py-3 text-sm" key={zone.id}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <b>{zone.zone_name}</b>
                  <span className={`badge ${zone.is_active ? statusBadgeClass("active") : statusBadgeClass("default")}`}>
                    {zone.is_active ? "Active" : "Inactive"}
                  </span>
                </div>
                <p className="text-xs text-stone-500 mt-0.5">
                  {zone.town}, {zone.province} · {formatZar(zone.fee_cents)}
                </p>
                <DeliveryZoneToggle id={zone.id} active={zone.is_active} />
              </div>
            ))}
            {deliveryZones.length === 0 && (
              <p className="text-sm text-stone-500 py-3">
                {zonesRes.error
                  ? "Delivery zones table is unavailable until the operations SQL migration is applied."
                  : "No delivery zones configured. Add only verified fees and areas before enabling them."}
              </p>
            )}
          </div>
        </section>

        <section className="soft-card p-5 sm:p-6">
          <h2 className="font-black text-xl">Review moderation</h2>
          <div className="divide-y divide-stone-200 mt-3">
            {reviews.map((review) => (
              <div className="py-3 text-sm" key={review.id}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <b>{review.rating}/5 stars</b>
                  <span className={`badge ${statusBadgeClass(review.status)}`}>
                    {formatStatusLabel(review.status)}
                  </span>
                </div>
                <p className="text-xs text-stone-600 mt-1">{review.review_text || "No written comment"}</p>
                <div className="flex flex-wrap gap-2 mt-2">
                  <ModerationButton
                    endpoint={`/api/admin/reviews/${review.id}`}
                    status="published"
                    currentStatus={review.status}
                    label="Publish"
                  />
                  <ModerationButton
                    endpoint={`/api/admin/reviews/${review.id}`}
                    status="rejected"
                    currentStatus={review.status}
                    label="Reject"
                  />
                  <ModerationButton
                    endpoint={`/api/admin/reviews/${review.id}`}
                    status="removed"
                    currentStatus={review.status}
                    label="Remove"
                  />
                </div>
              </div>
            ))}
            {reviews.length === 0 && (
              <p className="text-sm text-stone-500 py-4">No reviews found.</p>
            )}
          </div>
        </section>

        <section className="soft-card p-5 sm:p-6 lg:col-span-2">
          <h2 className="font-black text-xl">Orders & supplier sales ledger</h2>
          <p className="text-xs text-stone-500 mt-1">Each order line is linked to its supplier and product. Payout figures below are calculated from the recorded order item and only counted as payable after a verified paid_at timestamp.</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-4">
            <div className="rounded-lg bg-stone-50 p-3"><p className="text-xs text-stone-500">Recorded orders</p><b className="text-xl">{orders.length}</b></div>
            <div className="rounded-lg bg-stone-50 p-3"><p className="text-xs text-stone-500">Units sold (recorded lines)</p><b className="text-xl">{soldUnits}</b></div>
            <div className="rounded-lg bg-stone-50 p-3"><p className="text-xs text-stone-500">Supplier payout on paid orders</p><b className="text-xl">{formatZar(paidSupplierPayoutCents)}</b></div>
          </div>
          <h3 className="font-bold mt-5">Products sold by supplier</h3>
          <div className="divide-y divide-stone-200 mt-2">
            {orderItems.map((item) => {
              const order = orders.find((entry) => entry.id === item.order_id);
              const isPaid = Boolean(order?.paid_at);
              return (
                <div className="py-3 text-sm" key={item.id}>
                  <div className="flex flex-wrap justify-between gap-2">
                    <b>{item.suppliers?.business_name || "Supplier record unavailable"}</b>
                    <span className={isPaid ? "text-emerald-700 font-semibold" : "text-amber-700 font-semibold"}>{isPaid ? "Payment timestamp recorded" : "Not confirmed paid"}</span>
                  </div>
                  <p className="mt-1">{item.products?.title || item.product_title_snapshot} · Order {order?.order_number || item.order_id}</p>
                  <p className="text-xs text-stone-500 mt-1">{item.products?.category || "Category unavailable"} · Qty {item.quantity} · {item.products?.sku ? "SKU " + item.products.sku + " · " : ""}{item.products?.description || "No further product description recorded."}</p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-2 text-xs">
                    <span>Customer unit price: <b>{formatZar(item.customer_unit_price_cents)}</b></span>
                    <span>Base unit price: <b>{formatZar(item.base_unit_price_cents)}</b></span>
                    <span>Commission/unit: <b>{formatZar(item.commission_cents)}</b></span>
                    <span>{isPaid ? "Supplier payout/unit" : "Estimated payout/unit"}: <b>{formatZar(item.supplier_payout_cents)}</b></span>
                  </div>
                  <p className="text-xs text-stone-500 mt-1">Line supplier payout: {formatZar(item.supplier_payout_cents * item.quantity)} · Recorded {new Date(item.created_at).toLocaleString("en-ZA")}</p>
                </div>
              );
            })}
            {orderItems.length === 0 && <p className="text-sm text-stone-500 py-4">No order items recorded yet.</p>}
          </div>
          <h3 className="font-bold mt-5">Order totals</h3>
          <div className="divide-y divide-stone-200 mt-3">
            {orders.map((order) => (
              <div className="py-2.5 flex flex-wrap justify-between gap-2 text-sm" key={order.id}>
                <span>
                  <b>{order.order_number}</b> · {formatStatusLabel(order.status)}
                </span>
                <span className="font-semibold">{formatZar(order.total_cents)}</span>
              </div>
            ))}
            {orders.length === 0 && <p className="text-sm text-stone-500 py-4">No orders yet.</p>}
          </div>
        </section>

        <section className="soft-card p-5 sm:p-6">
          <h2 className="font-black text-xl">Weekly supplier sales &amp; payment proof</h2>
          <p className="text-xs text-stone-500 mt-1">Only paid orders appear here. Supplier funds are separated from OPENMARKET markup.</p>
          <dl className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4 text-sm">
            <div><dt className="text-xs text-stone-500">Units sold</dt><dd className="font-black text-lg">{weeklySalesTotals.units}</dd></div>
            <div><dt className="text-xs text-stone-500">Supplier amounts</dt><dd className="font-black">{formatZar(weeklySalesTotals.supplier)}</dd></div>
            <div><dt className="text-xs text-stone-500">OPENMARKET markup</dt><dd className="font-black">{formatZar(weeklySalesTotals.markup)}</dd></div>
            <div><dt className="text-xs text-stone-500">Product sales total</dt><dd className="font-black">{formatZar(weeklySalesTotals.customer)}</dd></div>
          </dl>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead><tr className="border-b border-stone-200 text-stone-500"><th className="py-2 pr-3">Week</th><th className="py-2 pr-3">Supplier</th><th className="py-2 pr-3">Product</th><th className="py-2 pr-3">Qty</th><th className="py-2 pr-3">Supplier amount</th><th className="py-2 pr-3">12.5% markup</th><th className="py-2">Customer total</th></tr></thead>
              <tbody>{weeklySales.map((line, index) => <tr key={line.order_number + line.product_title_snapshot + index} className="border-b border-stone-100"><td className="py-2 pr-3 whitespace-nowrap">{line.week_start}</td><td className="py-2 pr-3">{line.supplier_name}</td><td className="py-2 pr-3">{line.product_title_snapshot}</td><td className="py-2 pr-3">{line.quantity}</td><td className="py-2 pr-3 whitespace-nowrap">{formatZar(line.supplier_amount_cents)}</td><td className="py-2 pr-3 whitespace-nowrap">{formatZar(line.openmarket_markup_cents)}</td><td className="py-2 whitespace-nowrap">{formatZar(line.customer_product_total_cents)}</td></tr>)}</tbody>
            </table>
          </div>
          {weeklySales.length === 0 && <p className="text-sm text-stone-500 py-3">No paid product sales have been recorded yet.</p>}
          <h2 className="font-black text-xl">Financial ledger (read-only)</h2>
          <div className="divide-y divide-stone-200 mt-3">
            {ledger.map((entry) => (
              <div className="py-2 flex justify-between gap-2 text-sm" key={entry.id}>
                <span>{entry.entry_type}</span>
                <span className="font-semibold">
                  {formatZar(entry.amount_cents)} ({entry.currency})
                </span>
              </div>
            ))}
            {ledger.length === 0 && <p className="text-sm text-stone-500 py-4">No ledger entries yet.</p>}
          </div>
        </section>

        <section className="soft-card p-5 sm:p-6">
          <h2 className="font-black text-xl">Payment webhooks</h2>
          <div className="divide-y divide-stone-200 mt-3">
            {events.map((event) => (
              <div className="py-2 text-sm" key={event.id}>
                <b>{event.provider}</b> · {event.event_type} · {event.status}
              </div>
            ))}
            {events.length === 0 && (
              <p className="text-sm text-stone-500 py-4">No webhook events recorded yet.</p>
            )}
          </div>
          <p className="text-xs text-stone-500 mt-3">
            Payment-provider settlement and refund actions remain disabled until a verified provider adapter is
            configured.
          </p>
        </section>

        <section className="soft-card p-5 sm:p-6 lg:col-span-2">
          <h2 className="font-black text-xl">Audit activity</h2>
          <div className="divide-y divide-stone-200 mt-3">
            {audit.map((entry) => (
              <div className="py-2 flex flex-wrap justify-between gap-2 text-sm" key={entry.id}>
                <span>
                  <b>{entry.action}</b> · {entry.entity_type}
                </span>
                <span className="text-xs text-stone-500">
                  {new Date(entry.created_at).toLocaleString("en-ZA")}
                </span>
              </div>
            ))}
            {audit.length === 0 && <p className="text-sm text-stone-500 py-4">No audit activity yet.</p>}
          </div>
        </section>
      </div>
    </main>
  );
}
