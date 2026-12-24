import Link from "next/link";
import { redirect } from "next/navigation";
import { Package, ShoppingBag, MessageSquare, Store, ShieldCheck, RotateCcw } from "lucide-react";
import { createOptionalClient } from "@/lib/supabase/server";
import type { NotificationRow } from "@/lib/types";
import AccountProfileForm from "@/components/AccountProfileForm";
import NotificationsPanel from "@/components/NotificationsPanel";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "My account",
};

interface ProfileRow {
  display_name: string | null;
  phone: string | null;
  province: string | null;
}

interface SupplierSummaryRow {
  id: string;
  status: string;
}

export default async function AccountPage() {
  const supabase = await createOptionalClient();
  if (!supabase) redirect("/login?error=config");

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();
  if (authError || !user) redirect("/login?next=/account");

  let profile: ProfileRow | null = null;
  let notifications: NotificationRow[] = [];
  let supplier: SupplierSummaryRow | null = null;
  let isStaff = false;

  try {
    const [profileRes, notificationsRes, supplierRes, staffRes] = await Promise.all([
      supabase.from("profiles").select("display_name,phone,province").eq("id", user.id).maybeSingle(),
      supabase
        .from("notifications")
        .select("id,title,body,read_at,created_at")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(30),
      supabase.from("suppliers").select("id,status").eq("owner_user_id", user.id).maybeSingle(),
      supabase.rpc("current_user_is_staff"),
    ]);

    if (!profileRes.error && profileRes.data) {
      profile = profileRes.data as ProfileRow;
    }
    if (!notificationsRes.error && Array.isArray(notificationsRes.data)) {
      notifications = notificationsRes.data as NotificationRow[];
    }
    if (!supplierRes.error && supplierRes.data) {
      supplier = supplierRes.data as SupplierSummaryRow;
    }
    if (!staffRes.error) {
      isStaff = Boolean(staffRes.data);
    }
  } catch {
    // Render account shell safely even if a secondary table lookup fails.
  }

  return (
    <main className="container min-h-screen py-8 sm:py-10">
      <Link href="/" className="text-leaf font-bold text-sm hover:underline">
        ← OPENMARKET home
      </Link>

      <div className="max-w-4xl mt-6 space-y-6">
        <section className="soft-card p-6 sm:p-7">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="eyebrow">Customer account</div>
              <h1 className="text-3xl font-black mt-1">Your account</h1>
              <p className="text-stone-600 text-sm mt-2">
                Signed in as <strong>{user.email ?? "your account"}</strong>
              </p>
            </div>
            <form action="/auth/signout" method="post">
              <button type="submit" className="btn-secondary">
                Sign out
              </button>
            </form>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 mt-6">
            <Link href="/orders" className="rounded-xl border border-stone-200 p-4 hover:border-leaf transition flex items-center gap-3">
              <Package size={19} className="text-leaf shrink-0" />
              <div>
                <div className="font-bold text-sm">My orders</div>
                <div className="text-xs text-stone-500">Track status &amp; history</div>
              </div>
            </Link>
            <Link href="/cart" className="rounded-xl border border-stone-200 p-4 hover:border-leaf transition flex items-center gap-3">
              <ShoppingBag size={19} className="text-leaf shrink-0" />
              <div>
                <div className="font-bold text-sm">Shopping cart</div>
                <div className="text-xs text-stone-500">Review items &amp; delivery</div>
              </div>
            </Link>
            <Link href="/requests" className="rounded-xl border border-stone-200 p-4 hover:border-leaf transition flex items-center gap-3">
              <MessageSquare size={19} className="text-leaf shrink-0" />
              <div>
                <div className="font-bold text-sm">Customer requests</div>
                <div className="text-xs text-stone-500">Post what you need</div>
              </div>
            </Link>
            <Link href="/returns" className="rounded-xl border border-stone-200 p-4 hover:border-leaf transition flex items-center gap-3">
              <RotateCcw size={19} className="text-leaf shrink-0" />
              <div>
                <div className="font-bold text-sm">Returns &amp; refunds</div>
                <div className="text-xs text-stone-500">Get order support</div>
              </div>
            </Link>
            <Link
              href={supplier ? "/supplier/dashboard" : "/supplier"}
              className="rounded-xl border border-stone-200 p-4 hover:border-leaf transition flex items-center gap-3"
            >
              <Store size={19} className="text-leaf shrink-0" />
              <div>
                <div className="font-bold text-sm">
                  {supplier ? "Supplier dashboard" : "Become a supplier"}
                </div>
                <div className="text-xs text-stone-500">
                  {supplier ? `Status: ${supplier.status}` : "Sell your products"}
                </div>
              </div>
            </Link>
            {isStaff && (
              <Link
                href="/admin"
                className="rounded-xl border border-ink bg-ink text-white p-4 hover:bg-stone-800 transition flex items-center gap-3"
              >
                <ShieldCheck size={19} className="text-[#88c9b0] shrink-0" />
                <div>
                  <div className="font-bold text-sm">Admin operations</div>
                  <div className="text-xs text-stone-300">Manage products &amp; reviews</div>
                </div>
              </Link>
            )}
          </div>

          <div className="border-t border-stone-200 mt-7 pt-6">
            <h2 className="font-black text-lg">Profile details</h2>
            <p className="text-xs text-stone-500 mt-1">
              Keep your contact information accurate for order updates and support.
            </p>
            <AccountProfileForm
              userId={user.id}
              initialDisplayName={profile?.display_name ?? ""}
              initialPhone={profile?.phone ?? ""}
              initialProvince={profile?.province ?? ""}
            />
          </div>
        </section>

        <NotificationsPanel initial={notifications} />
      </div>
    </main>
  );
}
