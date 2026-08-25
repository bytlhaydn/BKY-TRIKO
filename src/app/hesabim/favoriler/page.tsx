import Link from "next/link";
import { Heart } from "lucide-react";

import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/dal";
import { toNumber } from "@/lib/money";
import { ProductCard } from "@/components/product-card";
import type { ProductListItem } from "@/lib/products";

export default async function FavoritesPage() {
  const user = await requireAuth("/hesabim/favoriler");

  const favorites = await prisma.favorite.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    include: {
      product: {
        include: {
          images: { orderBy: { sortOrder: "asc" }, take: 2 },
          category: { select: { name: true, slug: true } },
          variants: {
            where: { isActive: true },
            select: { color: true, colorHex: true, stock: true },
          },
        },
      },
    },
  });

  const products: ProductListItem[] = favorites
    .filter((favorite) => favorite.product.isActive)
    .map(({ product }) => ({
      id: product.id,
      name: product.name,
      slug: product.slug,
      price: toNumber(product.basePrice),
      comparePrice: product.comparePrice ? toNumber(product.comparePrice) : null,
      isFeatured: product.isFeatured,
      images: product.images.map((image) => ({
        url: image.url,
        alt: image.alt,
      })),
      category: product.category,
      colors: Array.from(
        new Map(
          product.variants.map((variant) => [
            variant.color,
            { name: variant.color, hex: variant.colorHex },
          ]),
        ).values(),
      ),
      totalStock: product.variants.reduce((sum, v) => sum + v.stock, 0),
    }));

  return (
    <div>
      <h2 className="font-display text-xl text-ink">Favorilerim</h2>

      {products.length === 0 ? (
        <div className="mt-5 border border-border bg-shell px-5 py-14 text-center">
          <Heart className="mx-auto size-8 text-ink-muted" strokeWidth={1.25} />
          <p className="mt-3 text-sm text-ink-soft">
            Henüz favori ürününüz yok.
          </p>
          <Link
            href="/urunler"
            className="mt-4 inline-block text-sm text-brand-dark underline underline-offset-4"
          >
            Ürünlere göz at
          </Link>
        </div>
      ) : (
        <div className="mt-5 grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-3">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
