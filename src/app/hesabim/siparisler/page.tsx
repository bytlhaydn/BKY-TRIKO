import Image from "next/image";
import Link from "next/link";
import { Package } from "lucide-react";

import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/dal";
import { formatPrice } from "@/lib/money";
import { ORDER_STATUS_LABELS, orderStatusTone } from "@/lib/order-status";
import { cn } from "@/lib/utils";

export default async function AccountOrdersPage() {
  const user = await requireAuth("/hesabim/siparisler");

  const orders = await prisma.order.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    include: {
      items: { take: 4, select: { id: true, imageUrl: true, productName: true } },
      _count: { select: { items: true } },
      shipment: { select: { trackingNumber: true, trackingUrl: true } },
    },
  });

  if (orders.length === 0) {
    return (
      <div>
        <h2 className="font-display text-xl text-ink">Siparişlerim</h2>
        <div className="mt-5 border border-border bg-shell px-5 py-14 text-center">
          <Package className="mx-auto size-8 text-ink-muted" strokeWidth={1.25} />
          <p className="mt-3 text-sm text-ink-soft">Henüz siparişiniz yok.</p>
          <Link
            href="/urunler"
            className="mt-4 inline-block text-sm text-brand-dark underline underline-offset-4"
          >
            Alışverişe başla
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div>
      <h2 className="font-display text-xl text-ink">Siparişlerim</h2>

      <ul className="mt-5 space-y-4">
        {orders.map((order) => (
          <li key={order.id} className="border border-border bg-shell">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-3.5">
              <div>
                <Link
                  href={`/siparis/${order.orderNumber}`}
                  className="font-mono text-xs text-ink underline-offset-4 hover:underline"
                >
                  {order.orderNumber}
                </Link>
                <p className="mt-0.5 text-xs text-ink-muted">
                  {new Intl.DateTimeFormat("tr-TR", { dateStyle: "long" }).format(
                    order.createdAt,
                  )}
                </p>
              </div>

              <div className="flex items-center gap-3">
                <span
                  className={cn(
                    "border px-2 py-0.5 text-[0.625rem]",
                    orderStatusTone(order.status),
                  )}
                >
                  {ORDER_STATUS_LABELS[order.status] ?? order.status}
                </span>
                <span className="text-sm text-ink">{formatPrice(order.total)}</span>
              </div>
            </div>

            <div className="flex items-center gap-3 px-5 py-4">
              <ul className="flex gap-2">
                {order.items.map((item) => (
                  <li
                    key={item.id}
                    className="relative size-14 overflow-hidden bg-cream"
                  >
                    {item.imageUrl && (
                      <Image
                        src={item.imageUrl}
                        alt={item.productName}
                        fill
                        sizes="56px"
                        className="object-cover"
                      />
                    )}
                  </li>
                ))}
              </ul>

              {order._count.items > order.items.length && (
                <span className="text-xs text-ink-muted">
                  +{order._count.items - order.items.length} ürün
                </span>
              )}

              <Link
                href={`/siparis/${order.orderNumber}`}
                className="ml-auto text-xs text-ink-soft underline underline-offset-4 hover:text-ink"
              >
                Detay
              </Link>
            </div>

            {order.shipment?.trackingNumber && (
              <div className="border-t border-border px-5 py-3 text-xs text-ink-soft">
                Kargo takip no:{" "}
                <span className="font-mono text-ink">
                  {order.shipment.trackingNumber}
                </span>
                {order.shipment.trackingUrl && (
                  <a
                    href={order.shipment.trackingUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ml-2 text-brand-dark underline underline-offset-4"
                  >
                    Takip et
                  </a>
                )}
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
