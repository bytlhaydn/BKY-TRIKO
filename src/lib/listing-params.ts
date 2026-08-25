import type { ProductSort } from "@/lib/products";

/**
 * `/urunler` ve `/kategori/[slug]` aynı query-string sözleşmesini kullanıyor;
 * ayrıştırma mantığı burada tek yerde tutuluyor.
 */

const VALID_SORTS: ProductSort[] = ["yeni", "artan-fiyat", "azalan-fiyat"];

function single(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function multi(value: string | string[] | undefined): string[] {
  if (!value) return [];
  return Array.isArray(value) ? value : [value];
}

function parsePrice(value: string | undefined): number | undefined {
  if (!value) return undefined;
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : undefined;
}

export function parseListingParams(
  params: Record<string, string | string[] | undefined>,
) {
  const sortRaw = single(params.sirala);
  const sort: ProductSort = VALID_SORTS.includes(sortRaw as ProductSort)
    ? (sortRaw as ProductSort)
    : "yeni";

  const pageRaw = Number(single(params.sayfa));
  const page = Number.isInteger(pageRaw) && pageRaw > 0 ? pageRaw : 1;

  const search = single(params.q)?.trim();
  const sizes = multi(params.beden);
  const colors = multi(params.renk);

  const minPriceRaw = single(params.fiyatMin);
  const maxPriceRaw = single(params.fiyatMax);
  const minPrice = parsePrice(minPriceRaw);
  const maxPrice = parsePrice(maxPriceRaw);

  return { sort, page, search, sizes, colors, minPrice, maxPrice, minPriceRaw, maxPriceRaw };
}
