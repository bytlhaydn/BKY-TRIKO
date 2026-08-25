import type { Metadata } from "next";
import Link from "next/link";
import { ShoppingBag } from "lucide-react";

import { getCart, calculateCartTotals } from "@/lib/cart";
import { getShippingSettings, shippingCostFor } from "@/lib/settings";
import { formatPrice, fromKurus, toKurus } from "@/lib/money";
import { CartLineItem, type CartLine } from "@/components/cart-line-item";

export const metadata: Metadata = {
  title: "Sepetim",
  robots: { index: false },
};

export default async function CartPage() {
  const cart = await getCart();
  const { lines, subtotal, itemCount } = calculateCartTotals(cart);
  const shippingSettings = await getShippingSettings();

  if (itemCount === 0) {
    return (
      <div className="container-page flex flex-col items-center py-24 text-center">
        <ShoppingBag className="size-10 text-ink-muted" strokeWidth={1.25} />
        <h1 className="mt-5 font-display text-2xl text-ink">Sepetiniz boş</h1>
        <p className="mt-2 text-sm text-ink-soft">
          Koleksiyona göz atıp beğendiğiniz parçaları sepete ekleyebilirsiniz.
        </p>
        <Link
          href="/urunler"
          className="mt-7 bg-brand-dark px-7 py-3.5 text-sm tracking-wide text-white transition-colors hover:bg-brand-deep"
        >
          Alışverişe Başla
        </Link>
      </div>
    );
  }

  const shippingCost = shippingCostFor(subtotal, shippingSettings);
  const total = fromKurus(toKurus(subtotal) + toKurus(shippingCost));
  const remainingForFreeShipping = fromKurus(
    toKurus(shippingSettings.freeShippingThreshold) - toKurus(subtotal),
  );

  const cartLines: CartLine[] = lines.map(({ item, unitPrice, lineTotal }) => ({
    itemId: item.id,
    productName: item.variant.product.name,
    productSlug: item.variant.product.slug,
    size: item.variant.size,
    color: item.variant.color,
    imageUrl: item.variant.product.images[0]?.url ?? null,
    unitPrice,
    lineTotal,
    quantity: item.quantity,
    stock: item.variant.stock,
  }));

  return (
    <div className="container-page py-10">
      <h1 className="font-display text-3xl text-ink">
        Sepetim <span className="text-base text-ink-muted">({itemCount} ürün)</span>
      </h1>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_22rem]">
        <ul>
          {cartLines.map((line) => (
            <CartLineItem key={line.itemId} line={line} />
          ))}
        </ul>

        <aside className="h-fit border border-border bg-shell p-6 lg:sticky lg:top-28">
          <h2 className="font-display text-lg text-ink">Sipariş Özeti</h2>

          <dl className="mt-5 space-y-3 text-sm">
            <div className="flex justify-between">
              <dt className="text-ink-soft">Ara Toplam</dt>
              <dd className="text-ink">{formatPrice(subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-ink-soft">Kargo</dt>
              <dd className="text-ink">
                {shippingCost === 0 ? (
                  <span className="text-success">Ücretsiz</span>
                ) : (
                  formatPrice(shippingCost)
                )}
              </dd>
            </div>
          </dl>

          {remainingForFreeShipping > 0 && (
            <p className="mt-4 border border-border bg-cream p-3 text-xs leading-relaxed text-ink-soft">
              Ücretsiz kargo için sepetinize{" "}
              <strong className="text-ink">
                {formatPrice(remainingForFreeShipping)}
              </strong>{" "}
              daha ekleyin.
            </p>
          )}

          <div className="mt-5 flex justify-between border-t border-border pt-4">
            <span className="text-sm text-ink">Toplam</span>
            <span className="font-display text-xl text-ink">
              {formatPrice(total)}
            </span>
          </div>

          <p className="mt-1 text-right text-xs text-ink-muted">
            KDV dahil fiyattır.
          </p>

          <Link
            href="/odeme"
            className="mt-6 block bg-brand-dark px-6 py-4 text-center text-sm tracking-wide text-white transition-colors hover:bg-brand-deep"
          >
            Ödemeye Geç
          </Link>

          <Link
            href="/urunler"
            className="mt-3 block text-center text-xs text-ink-soft underline underline-offset-4 hover:text-ink"
          >
            Alışverişe devam et
          </Link>
        </aside>
      </div>
    </div>
  );
}
