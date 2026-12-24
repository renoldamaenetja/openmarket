import type { Metadata, Viewport } from "next";
import AccessibilityTools from "@/components/AccessibilityTools";
import { CartProvider } from "@/components/CartProvider";
import CookieConsent from "@/components/CookieConsent";
import LegalFooter from "@/components/LegalFooter";
import SiteHeader from "@/components/SiteHeader";
import "./globals.css";

const siteUrl = "https://openmarkets.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "OPENMARKET South Africa | Shop Independent Local Businesses",
    template: "%s | OPENMARKET South Africa",
  },
  description:
    "Discover products from independent South African businesses. Shop fashion, beauty, home décor, accessories and more, starting in Limpopo.",
  applicationName: "OPENMARKET",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_ZA",
    url: siteUrl,
    siteName: "OPENMARKET",
    title: "OPENMARKET South Africa | Shop Independent Local Businesses",
    description:
      "Discover products from independent South African businesses. Shop fashion, beauty, home décor, accessories and more, starting in Limpopo.",
  },
  twitter: {
    card: "summary",
    title: "OPENMARKET South Africa",
    description:
      "Discover products from independent South African businesses, starting in Limpopo.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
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
