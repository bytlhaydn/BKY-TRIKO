import Link from "next/link";
import { AlertTriangle, Package, ShoppingCart, TrendingUp } from "lucide-react";

import { prisma } from "@/lib/prisma";
import { formatPrice, toNumber } from "@/lib/money";
import { ORDER_STATUS_LABELS, orderStatusTone } from "@/lib/order-status";
import { cn } from "@/lib/utils";

const PAID_STATUSES = ["PAID", "PREPARING", "SHIPPED", "DELIVERED"] as const;

export default async function AdminDashboard() {
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  const startOfMonth = new Date();
  startOfMonth.setDate(1);
  startOfMonth.setHours(0, 0, 0, 0);

  const [
    todayOrders,
    monthRevenue,
    pendingCount,
    lowStockVariants,
    recentOrders,
  ] = await Promise.all([
    prisma.order.count({
      where: { createdAt: { gte: startOfToday }, status: { in: [...PAID_STATUSES] } },
    }),
    prisma.order.aggregate({
      where: { createdAt: { gte: startOfMonth }, status: { in: [...PAID_STATUSES] } },
      _sum: { total: true },
    }),
    prisma.order.count({ where: { status: { in: ["PAID", "PREPARING"] } } }),
    prisma.productVariant.findMany({
      where: { isActive: true, stock: { lte: 3 } },
      orderBy: { stock: "asc" },
      take: 8,
      select: {
        id: true,
        size: true,
        color: true,
        stock: true,
        product: { select: { name: true, slug: true } },
      },
    }),
    prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      take: 8,
      select: {
        id: true,
        orderNumber: true,
        status: true,
        total: true,
        createdAt: true,
        shippingFullName: true,
      },
    }),
  ]);

  return (
    <div>
      <h1 className="font-display text-2xl text-ink">Panel</h1>

      {/* Özet kartlar */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={<ShoppingCart className="size-5" strokeWidth={1.5} />}
          label="Bugünkü Sipariş"
          value={String(todayOrders)}
        />
        <StatCard
          icon={<TrendingUp className="size-5" strokeWidth={1.5} />}
          label="Bu Ay Ciro"
          value={formatPrice(toNumber(monthRevenue._sum.total))}
        />
        <StatCard
          icon={<Package className="size-5" strokeWidth={1.5} />}
          label="Hazırlanacak"
          value={String(pendingCount)}
          href="/yonetim/siparisler?durum=PAID"
        />
        <StatCard
          icon={<AlertTriangle className="size-5" strokeWidth={1.5} />}
          label="Stoğu Azalan"
          value={String(lowStockVariants.length)}
          tone={lowStockVariants.length > 0 ? "warning" : undefined}
        />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        {/* Son siparişler */}
        <section className="border border-border bg-shell">
          <div className="flex items-center justify-between border-b border-border px-5 py-3.5">
            <h2 className="text-sm font-medium text-ink">Son Siparişler</h2>
            <Link
              href="/yonetim/siparisler"
              className="text-xs text-ink-soft underline underline-offset-4 hover:text-ink"
            >
              Tümü
            </Link>
          </div>

          {recentOrders.length === 0 ? (
            <p className="px-5 py-8 text-center text-sm text-ink-muted">
              Henüz sipariş yok.
            </p>
          ) : (
            <ul className="divide-y divide-border">
              {recentOrders.map((order) => (
                <li key={order.id}>
                  <Link
                    href={`/yonetim/siparisler/${order.orderNumber}`}
                    className="flex items-center justify-between gap-3 px-5 py-3 transition-colors hover:bg-linen"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-mono text-xs text-ink">
                        {order.orderNumber}
                      </p>
                      <p className="mt-0.5 truncate text-xs text-ink-muted">
                        {order.shippingFullName}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-3">
                      <span
                        className={cn(
                          "border px-2 py-0.5 text-[0.625rem]",
                          orderStatusTone(order.status),
                        )}
                      >
                        {ORDER_STATUS_LABELS[order.status] ?? order.status}
                      </span>
                      <span className="text-xs text-ink">
                        {formatPrice(order.total)}
                      </span>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Stok uyarıları */}
        <section className="border border-border bg-shell">
          <div className="flex items-center justify-between border-b border-border px-5 py-3.5">
            <h2 className="text-sm font-medium text-ink">Stoğu Azalan Ürünler</h2>
            <Link
              href="/yonetim/urunler"
              className="text-xs text-ink-soft underline underline-offset-4 hover:text-ink"
            >
              Ürünler
            </Link>
          </div>

          {lowStockVariants.length === 0 ? (
            <p className="px-5 py-8 text-center text-sm text-ink-muted">
              Stok seviyeleri iyi durumda.
            </p>
          ) : (
            <ul className="divide-y divide-border">
              {lowStockVariants.map((variant) => (
                <li
                  key={variant.id}
                  className="flex items-center justify-between gap-3 px-5 py-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs text-ink">
                      {variant.product.name}
                    </p>
                    <p className="mt-0.5 text-xs text-ink-muted">
                      {variant.color} · {variant.size}
                    </p>
                  </div>
                  <span
                    className={cn(
                      "shrink-0 border px-2 py-0.5 text-[0.625rem]",
                      variant.stock === 0
                        ? "border-danger/30 bg-danger/10 text-danger"
                        : "border-warning/30 bg-warning/10 text-warning",
                    )}
                  >
                    {variant.stock === 0 ? "Tükendi" : `${variant.stock} adet`}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  href,
  tone,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  href?: string;
  tone?: "warning";
}) {
  const content = (
    <div
      className={cn(
        "border bg-shell p-5 transition-colors",
        tone === "warning" ? "border-warning/40" : "border-border",
        href && "hover:bg-linen",
      )}
    >
      <div className="flex items-center gap-2 text-ink-muted">
        {icon}
        <span className="text-xs">{label}</span>
      </div>
      <p className="mt-3 font-display text-2xl text-ink">{value}</p>
    </div>
  );

  return href ? <Link href={href}>{content}</Link> : content;
}
