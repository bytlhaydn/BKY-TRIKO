import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { prisma } from "@/lib/prisma";
import { getProducts, type ProductSort } from "@/lib/products";
import { ProductListing } from "@/components/product-listing";

const VALID_SORTS: ProductSort[] = ["yeni", "artan-fiyat", "azalan-fiyat"];

function parseSort(value: string | undefined): ProductSort {
  return VALID_SORTS.includes(value as ProductSort)
    ? (value as ProductSort)
    : "yeni";
}

function parsePage(value: string | undefined): number {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : 1;
}

export async function generateMetadata({
  params,
}: PageProps<"/kategori/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const category = await prisma.category.findUnique({
    where: { slug },
    select: { name: true, description: true },
  });

  if (!category) return { title: "Kategori bulunamadı" };

  return {
    title: `${category.name} Modelleri`,
    description:
      category.description ?? `BKY Triko ${category.name.toLowerCase()} modelleri.`,
  };
}

export default async function CategoryPage({
  params,
  searchParams,
}: PageProps<"/kategori/[slug]">) {
  const { slug } = await params;
  const query = await searchParams;

  const category = await prisma.category.findFirst({
    where: { slug, isActive: true },
    select: { name: true, description: true, slug: true },
  });

  if (!category) notFound();

  const sort = parseSort(
    Array.isArray(query.sirala) ? query.sirala[0] : query.sirala,
  );
  const page = parsePage(
    Array.isArray(query.sayfa) ? query.sayfa[0] : query.sayfa,
  );

  const result = await getProducts({ categorySlug: category.slug, sort, page });

  return (
    <ProductListing
      title={category.name}
      description={category.description}
      products={result.products}
      total={result.total}
      page={result.page}
      pageCount={result.pageCount}
      sort={sort}
      basePath={`/kategori/${category.slug}`}
    />
  );
}
