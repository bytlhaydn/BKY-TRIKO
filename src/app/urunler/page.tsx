import type { Metadata } from "next";

import { getProducts, getFilterOptions } from "@/lib/products";
import { ProductListing } from "@/components/product-listing";
import { parseListingParams } from "@/lib/listing-params";

export const metadata: Metadata = {
  title: "Tüm Ürünler",
  description:
    "BKY Triko koleksiyonundaki tüm kazak, hırka, yelek ve triko elbise modelleri.",
};

export default async function ProductsPage({
  searchParams,
}: PageProps<"/urunler">) {
  const params = await searchParams;
  const { sort, page, search, sizes, colors, minPrice, maxPrice, minPriceRaw, maxPriceRaw } =
    parseListingParams(params);

  const [result, filterOptions] = await Promise.all([
    getProducts({ sort, page, search, sizes, colors, minPrice, maxPrice }),
    getFilterOptions(),
  ]);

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
      filterOptions={filterOptions}
      activeSizes={sizes}
      activeColors={colors}
      minPrice={minPriceRaw}
      maxPrice={maxPriceRaw}
    />
  );
}
