import Link from "next/link";

import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/money";
import { ORDER_STATUS_LABELS, orderStatusTone } from "@/lib/order-status";
import { cn } from "@/lib/utils";
import type { OrderStatus } from "@/generated/prisma/enums";

const STATUS_FILTERS: { value: string; label: string }[] = [
  { value: "", label: "Tümü" },
  { value: "PAID", label: "Ödendi" },
  { value: "PREPARING", label: "Hazırlanıyor" },
  { value: "SHIPPED", label: "Kargoda" },
  { value: "DELIVERED", label: "Teslim Edildi" },
  { value: "PENDING", label: "Ödeme Bekliyor" },
  { value: "CANCELLED", label: "İptal" },
  { value: "REFUNDED", label: "İade" },
];

const PER_PAGE = 25;

export default async function AdminOrdersPage({
  searchParams,
}: PageProps<"/yonetim/siparisler">) {
  const params = await searchParams;

  const statusParam = Array.isArray(params.durum) ? params.durum[0] : params.durum;
  const status = STATUS_FILTERS.some((f) => f.value === statusParam && f.value)
    ? (statusParam as OrderStatus)
    : undefined;

  const pageParam = Array.isArray(params.sayfa) ? params.sayfa[0] : params.sayfa;
  const page = Math.max(1, Number(pageParam) || 1);

  const where = status ? { status } : {};

  const [orders, total] = await Promise.all([
    prisma.order.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PER_PAGE,
      take: PER_PAGE,
      select: {
        id: true,
        orderNumber: true,
        status: true,
        total: true,
        createdAt: true,
        shippingFullName: true,
        email: true,
        _count: { select: { items: true } },
      },
    }),
    prisma.order.count({ where }),
  ]);

  const pageCount = Math.max(1, Math.ceil(total / PER_PAGE));

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-2xl text-ink">Siparişler</h1>
        <span className="text-sm text-ink-muted">{total} kayıt</span>
      </div>

      {/* Durum filtresi */}
      <ul className="mt-5 flex flex-wrap gap-1.5">
        {STATUS_FILTERS.map((filter) => {
          const isActive = (statusParam ?? "") === filter.value;
          const href = filter.value
            ? `/yonetim/siparisler?durum=${filter.value}`
            : "/yonetim/siparisler";
          return (
            <li key={filter.label}>
              <Link
                href={href}
                className={cn(
                  "border px-3 py-1.5 text-xs transition-colors",
                  isActive
                    ? "border-ink bg-ink text-cream"
                    : "border-border text-ink-soft hover:border-ink hover:text-ink",
                )}
              >
                {filter.label}
              </Link>
            </li>
          );
        })}
      </ul>

      {orders.length === 0 ? (
        <p className="mt-10 border border-border bg-shell px-5 py-10 text-center text-sm text-ink-muted">
          Bu filtreye uyan sipariş yok.
        </p>
      ) : (
        <div className="mt-6 overflow-x-auto border border-border">
          <table className="w-full min-w-[46rem] text-sm">
            <thead className="bg-shell text-left text-xs text-ink-muted">
              <tr>
                <th className="px-4 py-3 font-medium">Sipariş No</th>
                <th className="px-4 py-3 font-medium">Müşteri</th>
                <th className="px-4 py-3 font-medium">Tarih</th>
                <th className="px-4 py-3 font-medium">Ürün</th>
                <th className="px-4 py-3 font-medium">Durum</th>
                <th className="px-4 py-3 text-right font-medium">Tutar</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border bg-cream">
              {orders.map((order) => (
                <tr key={order.id} className="transition-colors hover:bg-shell">
                  <td className="px-4 py-3">
                    <Link
                      href={`/yonetim/siparisler/${order.orderNumber}`}
                      className="font-mono text-xs text-ink underline-offset-4 hover:underline"
                    >
                      {order.orderNumber}
                    </Link>
                  </td>
                  <td className="px-4 py-3">
                    <p className="text-ink">{order.shippingFullName}</p>
                    <p className="text-xs text-ink-muted">{order.email}</p>
                  </td>
                  <td className="px-4 py-3 text-xs text-ink-soft">
                    {new Intl.DateTimeFormat("tr-TR", {
                      dateStyle: "short",
                      timeStyle: "short",
                    }).format(order.createdAt)}
                  </td>
                  <td className="px-4 py-3 text-xs text-ink-soft">
                    {order._count.items} kalem
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={cn(
                        "border px-2 py-0.5 text-[0.625rem]",
                        orderStatusTone(order.status),
                      )}
                    >
                      {ORDER_STATUS_LABELS[order.status] ?? order.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right text-ink">
                    {formatPrice(order.total)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {pageCount > 1 && (
        <nav className="mt-6 flex justify-center gap-1.5">
          {Array.from({ length: pageCount }, (_, i) => i + 1).map((n) => {
            const query = new URLSearchParams();
            if (statusParam) query.set("durum", statusParam);
            if (n > 1) query.set("sayfa", String(n));
            const qs = query.toString();
            return (
              <Link
                key={n}
                href={qs ? `/yonetim/siparisler?${qs}` : "/yonetim/siparisler"}
                className={cn(
                  "border px-3 py-1.5 text-xs",
                  n === page
                    ? "border-ink bg-ink text-cream"
                    : "border-border text-ink-soft hover:border-ink",
                )}
              >
                {n}
              </Link>
            );
          })}
        </nav>
      )}
    </div>
  );
}
