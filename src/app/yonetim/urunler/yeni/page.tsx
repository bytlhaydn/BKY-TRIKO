import Link from "next/link";
import { ChevronLeft } from "lucide-react";

import { prisma } from "@/lib/prisma";
import { AdminProductForm } from "@/components/admin-product-form";

export default async function NewProductPage() {
  const categories = await prisma.category.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: "asc" },
    select: { id: true, name: true },
  });

  return (
    <div>
      <Link
        href="/yonetim/urunler"
        className="inline-flex items-center gap-1 text-xs text-ink-soft hover:text-ink"
      >
        <ChevronLeft className="size-3.5" />
        Ürünlere dön
      </Link>

      <h1 className="mt-3 font-display text-2xl text-ink">Yeni Ürün</h1>

      <div className="mt-6">
        <AdminProductForm categories={categories} />
      </div>
    </div>
  );
}
