import { prisma } from "@/lib/prisma";
import {
  AdminCategoryManager,
  type CategoryRow,
} from "@/components/admin-category-manager";

export default async function AdminCategoriesPage() {
  const categories = await prisma.category.findMany({
    orderBy: { sortOrder: "asc" },
    include: { _count: { select: { products: true } } },
  });

  const rows: CategoryRow[] = categories.map((category) => ({
    id: category.id,
    name: category.name,
    slug: category.slug,
    description: category.description,
    imageUrl: category.imageUrl,
    sortOrder: category.sortOrder,
    isActive: category.isActive,
    productCount: category._count.products,
  }));

  return (
    <div>
      <h1 className="font-display text-2xl text-ink">Kategoriler</h1>
      <p className="mt-1 text-sm text-ink-muted">
        Vitrindeki kategori menüsü buradan yönetilir.
      </p>

      <div className="mt-6">
        <AdminCategoryManager categories={rows} />
      </div>
    </div>
  );
}
