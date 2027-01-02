"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, Search, ShoppingBag, User, X } from "lucide-react";
import { useCart } from "@/components/CartProvider";

interface NavItem {
  href: string;
  label: string;
}

const PRIMARY_NAV: NavItem[] = [
  { href: "/products", label: "Shop" },
  { href: "/services", label: "Book Services" },
  { href: "/lastcall", label: "LASTCALL" },
  { href: "/unsold-stock", label: "Clearance" },
  { href: "/requests", label: "Requests" },
  { href: "/supplier", label: "Sell" },
];

const MOBILE_EXTRA_NAV: NavItem[] = [
  { href: "/account", label: "My account" },
  { href: "/orders", label: "My orders" },
  { href: "/returns", label: "Returns & refunds" },
  { href: "/policies", label: "Marketplace policies" },
];

export default function SiteHeader() {
  const pathname = usePathname();
  const { itemCount, hydrated } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setMenuOpen(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  const badgeCount = hydrated ? itemCount : 0;

  return (
    <header className="sticky top-0 z-40 border-b border-stone-200/90 bg-cream/95 backdrop-blur-md">
      <div className="container flex h-16 items-center justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full text-ink hover:bg-stone-200/60 md:hidden shrink-0"
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            {menuOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
          <Link href="/" className="site-brand shrink-0" aria-label="OPENMARKET home">
            OPEN<span>MARKET</span>
            <span className="text-coral">.</span>
          </Link>
        </div>

        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-1 lg:gap-2">
          {PRIMARY_NAV.map((item) => {
            const active = pathname === item.href || (item.href !== "/" && pathname.startsWith(`${item.href}/`));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-full px-3.5 py-2 text-sm font-semibold transition whitespace-nowrap ${
                  active ? "bg-ink text-white" : "text-stone-700 hover:bg-stone-200/70 hover:text-ink"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <Link
            href="/products#search"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full text-ink hover:bg-stone-200/70 transition"
            aria-label="Search products"
          >
            <Search size={19} />
          </Link>
          <Link
            href="/account"
            className="hidden sm:inline-flex h-10 items-center gap-1.5 rounded-full px-3 text-sm font-semibold text-ink hover:bg-stone-200/70 transition whitespace-nowrap"
          >
            <User size={17} />
            <span className="hidden lg:inline">Account</span>
          </Link>
          <Link
            href="/cart"
            className="relative inline-flex h-10 items-center gap-1.5 rounded-full bg-leaf px-3.5 sm:px-4 text-sm font-bold text-white hover:brightness-95 transition whitespace-nowrap"
            aria-label={`Shopping cart, ${badgeCount} ${badgeCount === 1 ? "item" : "items"}`}
          >
            <ShoppingBag size={16} />
            <span className="hidden sm:inline">Cart</span>
            <span
              data-testid="cart-badge"
              className="inline-flex min-w-[20px] h-5 items-center justify-center rounded-full bg-white/20 px-1.5 text-[11px] font-black"
            >
              {badgeCount}
            </span>
          </Link>
        </div>
      </div>

      {menuOpen && (
        <nav
          id="mobile-navigation"
          aria-label="Mobile navigation"
          className="md:hidden border-t border-stone-200 bg-white shadow-lg"
        >
          <div className="container py-3 grid gap-1">
            {PRIMARY_NAV.map((item) => {
              const active = pathname === item.href || (item.href !== "/" && pathname.startsWith(`${item.href}/`));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center rounded-xl px-4 py-3 text-sm font-bold min-h-[44px] ${
                    active ? "bg-leaf text-white" : "text-ink hover:bg-stone-100"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            <div className="my-2 border-t border-stone-200" />
            {MOBILE_EXTRA_NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center rounded-xl px-4 py-2.5 text-sm font-semibold text-stone-600 hover:bg-stone-100 hover:text-ink min-h-[44px]"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
