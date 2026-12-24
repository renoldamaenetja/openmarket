import type { Metadata, Viewport } from "next";
import AccessibilityTools from "@/components/AccessibilityTools";
import { CartProvider } from "@/components/CartProvider";
import CookieConsent from "@/components/CookieConsent";
import LegalFooter from "@/components/LegalFooter";
import SiteHeader from "@/components/SiteHeader";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "OPENMARKET | What you need. What businesses have.",
    template: "%s | OPENMARKET",
  },
  description:
    "Discover everyday products from independent South African businesses, starting locally in Limpopo.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-ZA">
      <body>
        <CartProvider>
          <a className="skip-link" href="#main-content">
            Skip to main content
          </a>
          <div className="site-access-bar">
            <span className="site-access-note truncate">
              Shop independent South African businesses · Local-first marketplace
            </span>
            <AccessibilityTools />
          </div>
          <SiteHeader />
          <div id="main-content">{children}</div>
          <LegalFooter />
          <CookieConsent />
        </CartProvider>
      </body>
    </html>
  );
}
