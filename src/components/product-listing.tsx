import Link from "next/link";

import type { ProductListItem, ProductSort } from "@/lib/products";
import { ProductCard } from "@/components/product-card";
import { SortSelect } from "@/components/sort-select";
import { ProductFilters } from "@/components/product-filters";

export function ProductListing({
  title,
  description,
  products,
  total,
  page,
  pageCount,
  sort,
  basePath,
  searchQuery,
  filterOptions,
  activeSizes = [],
  activeColors = [],
  minPrice,
  maxPrice,
}: {
  title: string;
  description?: string | null;
  products: ProductListItem[];
  total: number;
  page: number;
  pageCount: number;
  sort: ProductSort;
  basePath: string;
  searchQuery?: string;
  filterOptions: { sizes: string[]; colors: { name: string; hex: string | null }[] };
  activeSizes?: string[];
  activeColors?: string[];
  minPrice?: string;
  maxPrice?: string;
}) {
  const hasActiveFilters =
    activeSizes.length > 0 || activeColors.length > 0 || Boolean(minPrice) || Boolean(maxPrice);

  function pageHref(targetPage: number) {
    const params = new URLSearchParams();
    if (sort !== "yeni") params.set("sirala", sort);
    if (searchQuery) params.set("q", searchQuery);
    for (const size of activeSizes) params.append("beden", size);
    for (const color of activeColors) params.append("renk", color);
    if (minPrice) params.set("fiyatMin", minPrice);
    if (maxPrice) params.set("fiyatMax", maxPrice);
    if (targetPage > 1) params.set("sayfa", String(targetPage));
    const query = params.toString();
    return query ? `${basePath}?${query}` : basePath;
  }

  return (
    <div className="container-page py-10">
      <header className="border-b border-border pb-6">
        <h1 className="font-display text-3xl text-ink">{title}</h1>
        {description && (
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-soft">
            {description}
          </p>
        )}
      </header>

      <div className="grid gap-8 py-5 lg:grid-cols-[16rem_1fr]">
        <aside className="lg:pt-1">
          <ProductFilters
            sizes={filterOptions.sizes}
            colors={filterOptions.colors}
            basePath={basePath}
            currentSizes={activeSizes}
            currentColors={activeColors}
            minPrice={minPrice}
            maxPrice={maxPrice}
            sort={sort}
            searchQuery={searchQuery}
            hasActiveFilters={hasActiveFilters}
          />
        </aside>

        <div>
          <div className="flex items-center justify-between pb-5">
            <p className="text-sm text-ink-muted">
              {total} ürün{searchQuery ? ` · "${searchQuery}" için sonuçlar` : ""}
            </p>
            <SortSelect current={sort} />
          </div>

          {products.length === 0 ? (
            <div className="py-20 text-center">
              <p className="text-ink-soft">Bu kriterlere uygun ürün bulunamadı.</p>
              <Link
                href={hasActiveFilters ? basePath : "/urunler"}
                className="mt-4 inline-block text-sm text-brand-dark underline underline-offset-4"
              >
                {hasActiveFilters ? "Filtreleri temizle" : "Tüm ürünlere göz at"}
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}

          {pageCount > 1 && (
            <nav
              aria-label="Sayfalar"
              className="mt-14 flex items-center justify-center gap-1.5"
            >
              {Array.from({ length: pageCount }, (_, index) => index + 1).map(
                (pageNumber) => (
                  <Link
                    key={pageNumber}
                    href={pageHref(pageNumber)}
                    aria-current={pageNumber === page ? "page" : undefined}
                    className={
                      pageNumber === page
                        ? "border border-ink bg-ink px-3.5 py-2 text-sm text-cream"
                        : "border border-border px-3.5 py-2 text-sm text-ink-soft hover:border-ink hover:text-ink"
                    }
                  >
                    {pageNumber}
                  </Link>
                ),
              )}
            </nav>
          )}
        </div>
      </div>
    </div>
  );
}
