import Image from "next/image";
import Link from "next/link";
import { Plus } from "lucide-react";

import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/money";
import { cn } from "@/lib/utils";

export default async function AdminProductsPage() {
  const products = await prisma.product.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      name: true,
      slug: true,
      basePrice: true,
      isActive: true,
      isFeatured: true,
      category: { select: { name: true } },
      images: { orderBy: { sortOrder: "asc" }, take: 1, select: { url: true } },
      variants: {
        where: { isActive: true },
        select: { stock: true },
      },
    },
  });

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-2xl text-ink">Ürünler</h1>
        <Link
          href="/yonetim/urunler/yeni"
          className="flex items-center gap-1.5 bg-brand-dark px-5 py-2.5 text-sm text-white transition-colors hover:bg-brand-deep"
        >
          <Plus className="size-4" />
          Yeni Ürün
        </Link>
      </div>

      {products.length === 0 ? (
        <div className="mt-10 border border-border bg-shell px-5 py-14 text-center">
          <p className="text-sm text-ink-muted">Henüz ürün eklenmemiş.</p>
          <Link
            href="/yonetim/urunler/yeni"
            className="mt-4 inline-block text-sm text-brand-dark underline underline-offset-4"
          >
            İlk ürünü ekle
          </Link>
        </div>
      ) : (
        <div className="mt-6 overflow-x-auto border border-border">
          <table className="w-full min-w-[42rem] text-sm">
            <thead className="bg-shell text-left text-xs text-ink-muted">
              <tr>
                <th className="px-4 py-3 font-medium">Ürün</th>
                <th className="px-4 py-3 font-medium">Kategori</th>
                <th className="px-4 py-3 font-medium">Fiyat</th>
                <th className="px-4 py-3 font-medium">Toplam Stok</th>
                <th className="px-4 py-3 font-medium">Durum</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border bg-cream">
              {products.map((product) => {
                const totalStock = product.variants.reduce(
                  (sum, variant) => sum + variant.stock,
                  0,
                );

                return (
                  <tr key={product.id} className="transition-colors hover:bg-shell">
                    <td className="px-4 py-3">
                      <Link
                        href={`/yonetim/urunler/${product.id}`}
                        className="flex items-center gap-3"
                      >
                        <span className="relative size-12 shrink-0 overflow-hidden bg-shell">
                          {product.images[0] && (
                            <Image
                              src={product.images[0].url}
                              alt=""
                              fill
                              sizes="48px"
                              className="object-cover"
                            />
                          )}
                        </span>
                        <span className="text-ink underline-offset-4 hover:underline">
                          {product.name}
                        </span>
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-xs text-ink-soft">
                      {product.category?.name ?? "—"}
                    </td>
                    <td className="px-4 py-3 text-ink">
                      {formatPrice(product.basePrice)}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={cn(
                          "text-xs",
                          totalStock === 0
                            ? "text-danger"
                            : totalStock <= 5
                              ? "text-warning"
                              : "text-ink-soft",
                        )}
                      >
                        {totalStock} adet
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1.5">
                        <span
                          className={cn(
                            "border px-2 py-0.5 text-[0.625rem]",
                            product.isActive
                              ? "border-success/30 bg-success/10 text-success"
                              : "border-border bg-shell text-ink-muted",
                          )}
                        >
                          {product.isActive ? "Satışta" : "Pasif"}
                        </span>
                        {product.isFeatured && (
                          <span className="border border-brand/40 bg-brand/10 px-2 py-0.5 text-[0.625rem] text-brand-dark">
                            Öne çıkan
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
