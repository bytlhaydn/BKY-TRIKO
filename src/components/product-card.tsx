import Image from "next/image";
import Link from "next/link";

import { getFavoriteProductIds, type ProductListItem } from "@/lib/products";
import { formatPrice } from "@/lib/money";
import { cn } from "@/lib/utils";
import { FavoriteButton } from "@/components/favorite-button";

export async function ProductCard({ product }: { product: ProductListItem }) {
  const primaryImage = product.images[0];
  const hoverImage = product.images[1];
  const isOutOfStock = product.totalStock === 0;

  const favoriteIds = await getFavoriteProductIds();

  const discountPercent =
    product.comparePrice && product.comparePrice > product.price
      ? Math.round((1 - product.price / product.comparePrice) * 100)
      : null;

  return (
    <article className="group relative">
      <FavoriteButton
        productId={product.id}
        initialFavorited={favoriteIds.has(product.id)}
        returnTo={`/urun/${product.slug}`}
      />

      <Link href={`/urun/${product.slug}`} className="block">
        <div className="relative aspect-[3/4] overflow-hidden bg-shell">
          {primaryImage ? (
            <Image
              src={primaryImage.url}
              alt={primaryImage.alt ?? product.name}
              fill
              sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
              className={cn(
                "object-cover transition-opacity duration-300",
                hoverImage && "group-hover:opacity-0",
              )}
            />
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-ink-muted">
              Görsel yok
            </div>
          )}

          {hoverImage && (
            <Image
              src={hoverImage.url}
              alt=""
              aria-hidden
              fill
              sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
              className="object-cover opacity-0 transition-opacity duration-300 group-hover:opacity-100"
            />
          )}

          {discountPercent && !isOutOfStock && (
            <span className="absolute left-3 top-3 bg-accent px-2 py-1 text-[0.625rem] font-medium tracking-wide text-white">
              %{discountPercent} İNDİRİM
            </span>
          )}

          {isOutOfStock && (
            <div className="absolute inset-0 flex items-center justify-center bg-cream/70">
              <span className="border border-ink px-3 py-1.5 text-xs tracking-wider text-ink">
                TÜKENDİ
              </span>
            </div>
          )}
        </div>

        <div className="pt-3">
          <h3 className="text-sm font-medium text-ink group-hover:underline">
            {product.name}
          </h3>

          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-sm text-ink">{formatPrice(product.price)}</span>
            {product.comparePrice && (
              <span className="text-xs text-ink-muted line-through">
                {formatPrice(product.comparePrice)}
              </span>
            )}
          </div>
        </div>
      </Link>

      {product.colors.length > 0 && (
        <ul className="mt-2 flex items-center gap-1.5" aria-label="Mevcut renkler">
          {product.colors.map((color) => (
            <li
              key={color.name}
              title={color.name}
              className="size-3.5 rounded-full border border-border"
              style={{ backgroundColor: color.hex ?? "#cbd5cd" }}
            >
              <span className="sr-only">{color.name}</span>
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}
