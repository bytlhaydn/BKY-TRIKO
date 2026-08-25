import Image from "next/image";

import { formatPrice, toNumber } from "@/lib/money";
import { ORDER_STATUS_LABELS, orderStatusTone } from "@/lib/order-status";
import { cn } from "@/lib/utils";

type OrderItem = {
  id: string;
  productName: string;
  variantSize: string;
  variantColor: string;
  imageUrl: string | null;
  quantity: number;
  unitPrice: unknown;
  totalPrice: unknown;
};

type Order = {
  orderNumber: string;
  status: string;
  createdAt: Date;
  email: string;
  phone: string;
  subtotal: unknown;
  discountAmount: unknown;
  shippingCost: unknown;
  total: unknown;
  couponCode: string | null;
  shippingFullName: string;
  shippingCity: string;
  shippingDistrict: string;
  shippingAddress: string;
  customerNote: string | null;
  items: OrderItem[];
  shipment: {
    carrier: string;
    trackingNumber: string | null;
    trackingUrl: string | null;
  } | null;
  payment: {
    cardFamily: string | null;
    cardLastFour: string | null;
    installment: number;
  } | null;
};

export function OrderDetail({ order }: { order: Order }) {
  const discount = toNumber(order.discountAmount);

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_20rem]">
      <div>
        {/* Başlık */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-5">
          <div>
            <p className="eyebrow">Sipariş No</p>
            <p className="mt-1 font-mono text-sm text-ink">{order.orderNumber}</p>
          </div>
          <span
            className={cn(
              "border px-3 py-1.5 text-xs",
              orderStatusTone(order.status),
            )}
          >
            {ORDER_STATUS_LABELS[order.status] ?? order.status}
          </span>
        </div>

        {/* Kargo takibi */}
        {order.shipment?.trackingNumber && (
          <div className="mt-5 border border-border bg-shell p-4 text-sm">
            <p className="text-ink-soft">
              Kargo:{" "}
              <span className="text-ink">{order.shipment.carrier.toUpperCase()}</span>
            </p>
            <p className="mt-1 text-ink-soft">
              Takip No:{" "}
              <span className="font-mono text-ink">
                {order.shipment.trackingNumber}
              </span>
            </p>
            {order.shipment.trackingUrl && (
              <a
                href={order.shipment.trackingUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-block text-xs text-brand-dark underline underline-offset-4"
              >
                Kargo durumunu görüntüle
              </a>
            )}
          </div>
        )}

        {/* Ürünler */}
        <ul className="mt-6">
          {order.items.map((item) => (
            <li key={item.id} className="flex gap-4 border-b border-border py-4">
              <div className="relative size-20 shrink-0 overflow-hidden bg-shell">
                {item.imageUrl && (
                  <Image
                    src={item.imageUrl}
                    alt={item.productName}
                    fill
                    sizes="80px"
                    className="object-cover"
                  />
                )}
              </div>
              <div className="flex-1">
                <p className="text-sm text-ink">{item.productName}</p>
                <p className="mt-1 text-xs text-ink-muted">
                  {item.variantColor} · Beden {item.variantSize}
                </p>
                <p className="mt-1 text-xs text-ink-muted">
                  {item.quantity} adet × {formatPrice(item.unitPrice)}
                </p>
              </div>
              <p className="text-sm text-ink">{formatPrice(item.totalPrice)}</p>
            </li>
          ))}
        </ul>

        {/* Teslimat bilgileri */}
        <div className="mt-6 grid gap-6 sm:grid-cols-2">
          <div>
            <h3 className="eyebrow">Teslimat Adresi</h3>
            <address className="mt-2 text-sm not-italic leading-relaxed text-ink-soft">
              {order.shippingFullName}
              <br />
              {order.shippingAddress}
              <br />
              {order.shippingDistrict} / {order.shippingCity}
              <br />
              {order.phone}
            </address>
          </div>

          {order.payment && (
            <div>
              <h3 className="eyebrow">Ödeme</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                {order.payment.cardFamily ?? "Kredi Kartı"}
                {order.payment.cardLastFour && ` •••• ${order.payment.cardLastFour}`}
                <br />
                {order.payment.installment > 1
                  ? `${order.payment.installment} taksit`
                  : "Tek çekim"}
              </p>
            </div>
          )}
        </div>

        {order.customerNote && (
          <div className="mt-6">
            <h3 className="eyebrow">Sipariş Notu</h3>
            <p className="mt-2 text-sm text-ink-soft">{order.customerNote}</p>
          </div>
        )}
      </div>

      {/* Özet */}
      <aside className="h-fit border border-border bg-shell p-6">
        <h2 className="font-display text-lg text-ink">Özet</h2>
        <dl className="mt-5 space-y-2.5 text-sm">
          <div className="flex justify-between">
            <dt className="text-ink-soft">Ara Toplam</dt>
            <dd className="text-ink">{formatPrice(order.subtotal)}</dd>
          </div>
          {discount > 0 && (
            <div className="flex justify-between">
              <dt className="text-ink-soft">
                İndirim{order.couponCode ? ` (${order.couponCode})` : ""}
              </dt>
              <dd className="text-success">-{formatPrice(discount)}</dd>
            </div>
          )}
          <div className="flex justify-between">
            <dt className="text-ink-soft">Kargo</dt>
            <dd className="text-ink">
              {toNumber(order.shippingCost) === 0 ? (
                <span className="text-success">Ücretsiz</span>
              ) : (
                formatPrice(order.shippingCost)
              )}
            </dd>
          </div>
        </dl>

        <div className="mt-4 flex justify-between border-t border-border pt-4">
          <span className="text-sm text-ink">Toplam</span>
          <span className="font-display text-xl text-ink">
            {formatPrice(order.total)}
          </span>
        </div>

        <p className="mt-4 text-xs text-ink-muted">
          Sipariş tarihi:{" "}
          {new Intl.DateTimeFormat("tr-TR", {
            dateStyle: "long",
            timeStyle: "short",
          }).format(order.createdAt)}
        </p>
      </aside>
    </div>
  );
}
