import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/account/",
          "/admin/",
          "/login",
          "/auth/",
          "/supplier/dashboard/",
          "/supplier/products/",
        ],
      },
    ],
    sitemap: "https://openmarkets.vercel.app/sitemap.xml",
    host: "https://openmarkets.vercel.app",
  };
}
