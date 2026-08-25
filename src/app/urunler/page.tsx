import type { Metadata } from "next";

import { getProducts, type ProductSort } from "@/lib/products";
import { ProductListing } from "@/components/product-listing";

export const metadata: Metadata = {
  title: "Tüm Ürünler",
  description:
    "BKY Triko koleksiyonundaki tüm kazak, hırka, yelek ve triko elbise modelleri.",
};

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

export default async function ProductsPage({
  searchParams,
}: PageProps<"/urunler">) {
  const params = await searchParams;

  const sort = parseSort(
    Array.isArray(params.sirala) ? params.sirala[0] : params.sirala,
  );
  const page = parsePage(
    Array.isArray(params.sayfa) ? params.sayfa[0] : params.sayfa,
  );
  const search = (Array.isArray(params.q) ? params.q[0] : params.q)?.trim();

  const result = await getProducts({ sort, page, search });

  return (
    <ProductListing
      title={search ? "Arama Sonuçları" : "Tüm Ürünler"}
      description={
        search
          ? null
          : "Sınırlı sayıda üretilen triko parçalarımızın tamamı."
      }
      products={result.products}
      total={result.total}
      page={result.page}
      pageCount={result.pageCount}
      sort={sort}
      basePath="/urunler"
      searchQuery={search}
    />
  );
}
