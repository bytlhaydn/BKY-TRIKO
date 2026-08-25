import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { getCart, calculateCartTotals } from "@/lib/cart";
import { getCurrentUser } from "@/lib/dal";
import { getShippingSettings, shippingCostFor } from "@/lib/settings";
import { isPaymentConfigured } from "@/lib/payment";
import { CheckoutForm, type CheckoutLine } from "@/components/checkout-form";

export const metadata: Metadata = {
  title: "Ödeme",
  robots: { index: false },
};

export default async function CheckoutPage() {
  const cart = await getCart();
  const { lines, subtotal, itemCount } = calculateCartTotals(cart);

  if (itemCount === 0) redirect("/sepet");

  const [user, shippingSettings] = await Promise.all([
    getCurrentUser(),
    getShippingSettings(),
  ]);

  const checkoutLines: CheckoutLine[] = lines.map(({ item, lineTotal }) => ({
    id: item.id,
    name: item.variant.product.name,
    size: item.variant.size,
    color: item.variant.color,
    imageUrl: item.variant.product.images[0]?.url ?? null,
    quantity: item.quantity,
    lineTotal,
  }));

  return (
    <div className="container-page py-10">
      <h1 className="font-display text-3xl text-ink">Ödeme</h1>

      {!isPaymentConfigured() && (
        <p className="mt-5 border border-warning/40 bg-warning/5 px-4 py-3 text-sm text-warning">
          Ödeme altyapısı henüz yapılandırılmadı. Siparişi tamamlamak için
          .env dosyasına iyzico anahtarlarının girilmesi gerekiyor.
        </p>
      )}

      <div className="mt-8">
        <CheckoutForm
          lines={checkoutLines}
          subtotal={subtotal}
          shippingCost={shippingCostFor(subtotal, shippingSettings)}
          freeShippingThreshold={shippingSettings.freeShippingThreshold}
          defaults={{
            email: user?.email ?? "",
            name: user?.name ?? "",
            phone: user?.phone ?? "",
          }}
        />
      </div>
    </div>
  );
}
