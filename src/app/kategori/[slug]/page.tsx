import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { prisma } from "@/lib/prisma";
import { getProducts, getFilterOptions } from "@/lib/products";
import { ProductListing } from "@/components/product-listing";
import { parseListingParams } from "@/lib/listing-params";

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

  const { sort, page, sizes, colors, minPrice, maxPrice, minPriceRaw, maxPriceRaw } =
    parseListingParams(query);

  const [result, filterOptions] = await Promise.all([
    getProducts({ categorySlug: category.slug, sort, page, sizes, colors, minPrice, maxPrice }),
    getFilterOptions(category.slug),
  ]);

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
      filterOptions={filterOptions}
      activeSizes={sizes}
      activeColors={colors}
      minPrice={minPriceRaw}
      maxPrice={maxPriceRaw}
    />
  );
}
