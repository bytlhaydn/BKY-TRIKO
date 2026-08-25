import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";

import { prisma } from "@/lib/prisma";
import { toNumber } from "@/lib/money";
import {
  AdminProductForm,
  type ProductFormData,
} from "@/components/admin-product-form";

export default async function EditProductPage({
  params,
}: PageProps<"/yonetim/urunler/[id]">) {
  const { id } = await params;

  const [product, categories] = await Promise.all([
    prisma.product.findUnique({
      where: { id },
      include: {
        images: { orderBy: { sortOrder: "asc" } },
        variants: { orderBy: [{ color: "asc" }, { size: "asc" }] },
      },
    }),
    prisma.category.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
      select: { id: true, name: true },
    }),
  ]);

  if (!product) notFound();

  // Decimal alanlar client component'e geçebilmek için string/number'a çevrilir.
  const initial: ProductFormData = {
    id: product.id,
    name: product.name,
    slug: product.slug,
    description: product.description ?? "",
    categoryId: product.categoryId ?? "",
    basePrice: String(toNumber(product.basePrice)),
    comparePrice: product.comparePrice
      ? String(toNumber(product.comparePrice))
      : "",
    material: product.material ?? "",
    careInstructions: product.careInstructions ?? "",
    modelInfo: product.modelInfo ?? "",
    isActive: product.isActive,
    isFeatured: product.isFeatured,
    metaTitle: product.metaTitle ?? "",
    metaDescription: product.metaDescription ?? "",
    images: product.images.map((image) => image.url),
    variants: product.variants
      .filter((variant) => variant.isActive)
      .map((variant) => ({
        id: variant.id,
        size: variant.size,
        color: variant.color,
        colorHex: variant.colorHex ?? "",
        sku: variant.sku,
        stock: variant.stock,
        priceOverride: variant.priceOverride
          ? String(toNumber(variant.priceOverride))
          : "",
        isActive: variant.isActive,
      })),
  };

  return (
    <div>
      <Link
        href="/yonetim/urunler"
        className="inline-flex items-center gap-1 text-xs text-ink-soft hover:text-ink"
      >
        <ChevronLeft className="size-3.5" />
        Ürünlere dön
      </Link>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-2xl text-ink">{product.name}</h1>
        <Link
          href={`/urun/${product.slug}`}
          target="_blank"
          className="text-xs text-ink-soft underline underline-offset-4 hover:text-ink"
        >
          Mağazada görüntüle
        </Link>
      </div>

      <div className="mt-6">
        <AdminProductForm categories={categories} initial={initial} />
      </div>
    </div>
  );
}
