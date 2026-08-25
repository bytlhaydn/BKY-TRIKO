import type { MetadataRoute } from "next";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/yonetim",
        "/yonetim/",
        "/hesabim",
        "/hesabim/",
        "/sepet",
        "/odeme",
        "/odeme/",
        "/giris",
        "/kayit",
        "/sifremi-unuttum",
        "/sifre-sifirla",
        "/siparis/",
        "/api/",
      ],
    },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
