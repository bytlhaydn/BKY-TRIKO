import Link from "next/link";
import { Package } from "lucide-react";

import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/dal";
import { formatPrice } from "@/lib/money";
import { ORDER_STATUS_LABELS, orderStatusTone } from "@/lib/order-status";
import { cn } from "@/lib/utils";

export default async function AccountHomePage() {
  const user = await requireAuth("/hesabim");

  const [recentOrders, orderCount, addressCount, favoriteCount] =
    await Promise.all([
      prisma.order.findMany({
        where: { userId: user.id },
        orderBy: { createdAt: "desc" },
        take: 3,
        select: {
          id: true,
          orderNumber: true,
          status: true,
          total: true,
          createdAt: true,
          _count: { select: { items: true } },
        },
      }),
      prisma.order.count({ where: { userId: user.id } }),
      prisma.address.count({ where: { userId: user.id } }),
      prisma.favorite.count({ where: { userId: user.id } }),
    ]);

  return (
    <div>
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Sipariş" value={String(orderCount)} href="/hesabim/siparisler" />
        <Stat label="Kayıtlı Adres" value={String(addressCount)} href="/hesabim/adresler" />
        <Stat label="Favori Ürün" value={String(favoriteCount)} href="/hesabim/favoriler" />
      </div>

      <section className="mt-8">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl text-ink">Son Siparişlerim</h2>
          {orderCount > 3 && (
            <Link
              href="/hesabim/siparisler"
              className="text-sm text-ink-soft underline underline-offset-4 hover:text-ink"
            >
              Tümü
            </Link>
          )}
        </div>

        {recentOrders.length === 0 ? (
          <div className="mt-4 border border-border bg-shell px-5 py-12 text-center">
            <Package className="mx-auto size-8 text-ink-muted" strokeWidth={1.25} />
            <p className="mt-3 text-sm text-ink-soft">Henüz siparişiniz yok.</p>
            <Link
              href="/urunler"
              className="mt-4 inline-block text-sm text-brand-dark underline underline-offset-4"
            >
              Alışverişe başla
            </Link>
          </div>
        ) : (
          <ul className="mt-4 divide-y divide-border border border-border">
            {recentOrders.map((order) => (
              <li key={order.id}>
                <Link
                  href={`/siparis/${order.orderNumber}`}
                  className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 transition-colors hover:bg-shell"
                >
                  <div>
                    <p className="font-mono text-xs text-ink">
                      {order.orderNumber}
                    </p>
                    <p className="mt-1 text-xs text-ink-muted">
                      {new Intl.DateTimeFormat("tr-TR", {
                        dateStyle: "long",
                      }).format(order.createdAt)}{" "}
                      · {order._count.items} ürün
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
                    <span className="text-sm text-ink">
                      {formatPrice(order.total)}
                    </span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function Stat({
  label,
  value,
  href,
}: {
  label: string;
  value: string;
  href: string;
}) {
  return (
    <Link
      href={href}
      className="border border-border bg-shell p-5 transition-colors hover:bg-linen"
    >
      <p className="text-xs text-ink-muted">{label}</p>
      <p className="mt-2 font-display text-2xl text-ink">{value}</p>
    </Link>
  );
}
