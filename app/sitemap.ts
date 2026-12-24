import type { MetadataRoute } from "next";

const siteUrl = "https://openmarkets.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  const publicRoutes = [
    "",
    "/products",
    "/supplier",
    "/lastcall",
    "/unsold-stock",
    "/requests",
    "/policies",
    "/returns",
    "/privacy",
    "/terms",
    "/popia",
    "/cookies",
    "/paia",
    "/contact",
    "/supplier/termination",
  ];

  return publicRoutes.map((route) => ({
    url: `${siteUrl}${route}`,
    changeFrequency: route === "" ? "daily" : "weekly",
    priority: route === "" ? 1 : route === "/products" ? 0.9 : 0.6,
  }));
}
