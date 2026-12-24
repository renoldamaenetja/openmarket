import { calculateProductPricing } from "@/lib/pricing";
import { MARKETPLACE_CATEGORIES } from "@/lib/types";

export interface Product {
  id: string;
  title: string;
  category: string;
  supplier: string;
  supplierPrice: number;
  image: string;
  images?: string[];
  description: string;
  stock: number;
  badge?: string;
  originalPrice?: number;
  isDemo?: boolean;
}

export const categories: string[] = [...MARKETPLACE_CATEGORIES];

export const products: Product[] = [
  {
    id: "p1",
    title: "Daily Glow Skincare Set",
    category: "Beauty & skincare",
    supplier: "Demo Beauty Store",
    supplierPrice: 300,
    image: "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=900&q=85",
    description:
      "A demonstration skincare gift set. Confirm product ingredients, authenticity and expiry details before listing for sale.",
    stock: 12,
    badge: "Popular",
    isDemo: true,
  },
  {
    id: "p2",
    title: "Everlasting Rose Bouquet",
    category: "Artificial flowers",
    supplier: "Bloom & Home",
    supplierPrice: 180,
    image: "https://images.unsplash.com/photo-1490750967868-88aa4486c946?w=900&q=85",
    description: "Decorative artificial flower arrangement for home décor and gifting.",
    stock: 8,
    badge: "Decor pick",
    isDemo: true,
  },
  {
    id: "p3",
    title: "Everyday Crossbody Bag",
    category: "Bags & accessories",
    supplier: "Urban Finds",
    supplierPrice: 250,
    image: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=900&q=85",
    description: "A versatile everyday accessory. Replace demo image with supplier-approved product photography.",
    stock: 5,
    isDemo: true,
  },
  {
    id: "p4",
    title: "Minimal Home Vase",
    category: "Home décor",
    supplier: "House & Haven",
    supplierPrice: 220,
    image: "https://images.unsplash.com/photo-1578500494198-246f612d3b3d?w=900&q=85",
    description: "A decorative vase for shelves, tables and thoughtful gifts.",
    stock: 2,
    badge: "Low stock",
    isDemo: true,
  },
  {
    id: "p5",
    title: "Botanical Eau de Parfum",
    category: "Perfumes",
    supplier: "Scent Studio Demo",
    supplierPrice: 340,
    image: "https://images.unsplash.com/photo-1594035910387-fea47794261f?w=900&q=85",
    description: "Sample fragrance listing. Authenticity, sealed packaging and batch details must be verified before live sale.",
    stock: 6,
    badge: "Popular",
    isDemo: true,
  },
  {
    id: "p6",
    title: "Ceramic Styling Brush Set",
    category: "Hair & beauty tools",
    supplier: "Demo Beauty Store",
    supplierPrice: 165,
    image: "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=900&q=85",
    description: "Sample hair & beauty tool set for everyday styling.",
    stock: 9,
    isDemo: true,
  },
  {
    id: "p7",
    title: "Minimalist Wireless Earbuds",
    category: "Electronics",
    supplier: "Tech Point Demo",
    supplierPrice: 420,
    image: "https://images.unsplash.com/photo-1498049794561-7780e7231661?w=900&q=85",
    description: "Sample electronics listing. Warranty, safety compliance and box seal must be confirmed by the supplier.",
    stock: 4,
    isDemo: true,
  },
  {
    id: "p8",
    title: "Woven Gift Hamper Basket",
    category: "Gifts & occasions",
    supplier: "Bloom & Home",
    supplierPrice: 150,
    image: "https://images.unsplash.com/photo-1549465220-1a8b9238cd48?w=900&q=85",
    description: "Sample gift packaging basket for birthdays, anniversaries and corporate occasions.",
    stock: 2,
    badge: "Low stock",
    isDemo: true,
  },
];

export function marketPriceCents(supplierPrice: number): number {
  const baseCents = Math.max(1, Math.round(supplierPrice * 100));
  return calculateProductPricing(baseCents).customerProductPriceCents;
}

export function marketPrice(supplierPrice: number): number {
  return marketPriceCents(supplierPrice) / 100;
}

export function commission(supplierPrice: number): number {
  const baseCents = Math.max(1, Math.round(supplierPrice * 100));
  return calculateProductPricing(baseCents).commissionCents / 100;
}

export function supplierPayout(supplierPrice: number): number {
  const baseCents = Math.max(1, Math.round(supplierPrice * 100));
  return calculateProductPricing(baseCents).supplierPayoutCents / 100;
}

export function grossOpenMarketEarnings(supplierPrice: number): number {
  const baseCents = Math.max(1, Math.round(supplierPrice * 100));
  return calculateProductPricing(baseCents).openmarketGrossEarningsCents / 100;
}
