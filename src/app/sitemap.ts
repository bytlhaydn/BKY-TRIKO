import type { MetadataRoute } from "next";

import { prisma } from "@/lib/prisma";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

// DB'ye ihtiyacı var; `revalidate` tek başına build zamanındaki ilk üretimi
// ertelemiyor, sadece sonraki tazelemeyi. force-dynamic ile tamamen istek
// anına erteleniyor - aksi halde `next build` veritabanına bağlı hale gelir
// ve yerel geliştirme sunucusu (prisma dev) build worker'larının eşzamanlı
// yükü altında bağlantıyı kapatıp build'i kırabiliyor.
export const dynamic = "force-dynamic";

const STATIC_PATHS = [
  { path: "/", priority: 1, changeFrequency: "daily" as const },
  { path: "/urunler", priority: 0.9, changeFrequency: "daily" as const },
  { path: "/iletisim", priority: 0.5, changeFrequency: "yearly" as const },
  { path: "/sss", priority: 0.5, changeFrequency: "monthly" as const },
  { path: "/kargo-ve-teslimat", priority: 0.5, changeFrequency: "monthly" as const },
  { path: "/iade-ve-degisim", priority: 0.5, changeFrequency: "monthly" as const },
  { path: "/siparis-takip", priority: 0.3, changeFrequency: "yearly" as const },
  { path: "/gizlilik-politikasi", priority: 0.2, changeFrequency: "yearly" as const },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [categories, products] = await Promise.all([
    prisma.category.findMany({
      where: { isActive: true },
      select: { slug: true },
    }),
    prisma.product.findMany({
      where: { isActive: true },
      select: { slug: true, updatedAt: true },
    }),
  ]);

  const staticEntries: MetadataRoute.Sitemap = STATIC_PATHS.map((entry) => ({
    url: `${siteUrl}${entry.path}`,
    changeFrequency: entry.changeFrequency,
    priority: entry.priority,
  }));

  const categoryEntries: MetadataRoute.Sitemap = categories.map((category) => ({
    url: `${siteUrl}/kategori/${category.slug}`,
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  const productEntries: MetadataRoute.Sitemap = products.map((product) => ({
    url: `${siteUrl}/urun/${product.slug}`,
    lastModified: product.updatedAt,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  return [...staticEntries, ...categoryEntries, ...productEntries];
}
