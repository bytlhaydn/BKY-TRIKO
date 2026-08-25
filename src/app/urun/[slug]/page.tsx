import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";

import {
  getFavoriteProductIds,
  getProductBySlug,
  getRelatedProducts,
} from "@/lib/products";
import { getProductReviews } from "@/lib/reviews";
import { ProductGallery } from "@/components/product-gallery";
import { ProductPurchasePanel } from "@/components/product-purchase-panel";
import { ProductCard } from "@/components/product-card";
import { FavoriteButton } from "@/components/favorite-button";
import { ProductReviews } from "@/components/product-reviews";
import { StarRating } from "@/components/star-rating";
import { RecentlyViewed } from "@/components/recently-viewed";

export async function generateMetadata({
  params,
}: PageProps<"/urun/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) return { title: "Ürün bulunamadı" };

  return {
    title: product.metaTitle ?? product.name,
    description: product.metaDescription ?? product.description ?? undefined,
    openGraph: {
      title: product.name,
      description: product.description ?? undefined,
      images: product.images[0] ? [{ url: product.images[0].url }] : undefined,
    },
  };
}

export default async function ProductPage({ params }: PageProps<"/urun/[slug]">) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) notFound();

  const [related, favoriteIds, reviewData] = await Promise.all([
    getRelatedProducts(product.category?.slug, product.id),
    getFavoriteProductIds(),
    getProductReviews(product.id),
  ]);

  const details = [
    { label: "Malzeme", value: product.material },
    { label: "Yıkama", value: product.careInstructions },
    { label: "Model ölçüleri", value: product.modelInfo },
  ].filter((detail) => Boolean(detail.value));

  return (
    <div className="container-page py-8">
      {/* Breadcrumb */}
      <nav aria-label="Sayfa yolu">
        <ol className="flex flex-wrap items-center gap-1 text-xs text-ink-muted">
          <li>
            <Link href="/" className="hover:text-ink">
              Ana Sayfa
            </Link>
          </li>
          {product.category && (
            <>
              <ChevronRight className="size-3" />
              <li>
                <Link
                  href={`/kategori/${product.category.slug}`}
                  className="hover:text-ink"
                >
                  {product.category.name}
                </Link>
              </li>
            </>
          )}
          <ChevronRight className="size-3" />
          <li aria-current="page" className="text-ink-soft">
            {product.name}
          </li>
        </ol>
      </nav>

      <div className="mt-6 grid gap-10 md:grid-cols-2 md:gap-14">
        <ProductGallery images={product.images} productName={product.name} />

        <div>
          {product.category && (
            <p className="eyebrow">{product.category.name}</p>
          )}
          <h1 className="mt-2 font-display text-3xl leading-snug text-ink">
            {product.name}
          </h1>

          {reviewData.reviewCount > 0 && (
            <div className="mt-2 flex items-center gap-2">
              <StarRating rating={reviewData.averageRating} size="size-3.5" />
              <span className="text-xs text-ink-muted">
                {reviewData.averageRating.toFixed(1)} · {reviewData.reviewCount} değerlendirme
              </span>
            </div>
          )}

          <ProductPurchasePanel
            variants={product.variants}
            basePrice={product.basePrice}
            comparePrice={product.comparePrice}
          />

          <div className="mt-3">
            <FavoriteButton
              productId={product.id}
              initialFavorited={favoriteIds.has(product.id)}
              variant="button"
              returnTo={`/urun/${product.slug}`}
            />
          </div>

          {product.description && (
            <div className="mt-10 border-t border-border pt-6">
              <h2 className="eyebrow">Ürün Açıklaması</h2>
              <p className="mt-3 text-sm leading-relaxed text-ink-soft">
                {product.description}
              </p>
            </div>
          )}

          {details.length > 0 && (
            <dl className="mt-8 space-y-3 border-t border-border pt-6 text-sm">
              {details.map((detail) => (
                <div key={detail.label} className="flex gap-3">
                  <dt className="w-36 shrink-0 text-ink-muted">{detail.label}</dt>
                  <dd className="text-ink-soft">{detail.value}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      </div>

      <ProductReviews
        productId={product.id}
        reviews={reviewData.reviews}
        averageRating={reviewData.averageRating}
        reviewCount={reviewData.reviewCount}
        ownReview={reviewData.ownReview}
        isLoggedIn={reviewData.isLoggedIn}
      />

      {related.length > 0 && (
        <section className="mt-20">
          <h2 className="font-display text-2xl text-ink">Benzer Ürünler</h2>
          <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}

      <RecentlyViewed
        current={{
          slug: product.slug,
          name: product.name,
          price: product.basePrice,
          imageUrl: product.images[0]?.url ?? null,
        }}
      />
    </div>
  );
}
