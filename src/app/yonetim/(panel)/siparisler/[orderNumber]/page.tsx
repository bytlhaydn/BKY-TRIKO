import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";

import { prisma } from "@/lib/prisma";
import { OrderDetail } from "@/components/order-detail";
import { AdminOrderControls } from "@/components/admin-order-controls";

export default async function AdminOrderDetailPage({
  params,
}: PageProps<"/yonetim/siparisler/[orderNumber]">) {
  const { orderNumber } = await params;

  const order = await prisma.order.findUnique({
    where: { orderNumber },
    include: { items: true, payment: true, shipment: true, invoice: true },
  });

  if (!order) notFound();

  const canRefund =
    order.payment?.status === "SUCCESS" && order.status !== "REFUNDED";

  return (
    <div>
      <Link
        href="/yonetim/siparisler"
        className="inline-flex items-center gap-1 text-xs text-ink-soft hover:text-ink"
      >
        <ChevronLeft className="size-3.5" />
        Siparişlere dön
      </Link>

      <h1 className="mt-3 font-display text-2xl text-ink">
        Sipariş {order.orderNumber}
      </h1>

      <div className="mt-6 grid gap-8 xl:grid-cols-[1fr_20rem]">
        <div>
          <OrderDetail order={order} />

          {/* Fatura bilgileri - müşteri görünümünde yok */}
          <section className="mt-8 border border-border bg-shell p-5">
            <h2 className="text-sm font-medium text-ink">Fatura Bilgileri</h2>
            <dl className="mt-3 grid gap-2 text-xs sm:grid-cols-2">
              <Row
                label="Fatura tipi"
                value={order.invoiceType === "CORPORATE" ? "Kurumsal" : "Bireysel"}
              />
              {order.companyName && (
                <Row label="Şirket" value={order.companyName} />
              )}
              {order.taxNumber && <Row label="Vergi no" value={order.taxNumber} />}
              {order.taxOffice && (
                <Row label="Vergi dairesi" value={order.taxOffice} />
              )}
              {order.identityNumber && (
                <Row label="TC Kimlik No" value={order.identityNumber} />
              )}
              <Row
                label="Fatura adresi"
                value={
                  order.billingSameAsShipping
                    ? "Teslimat adresi ile aynı"
                    : `${order.billingAddress ?? "-"} ${order.billingDistrict ?? ""} / ${order.billingCity ?? ""}`
                }
              />
              <Row
                label="E-fatura durumu"
                value={
                  order.invoice
                    ? `${order.invoice.status}${order.invoice.invoiceNumber ? ` · ${order.invoice.invoiceNumber}` : ""}`
                    : "Henüz kesilmedi"
                }
              />
            </dl>
          </section>

          {order.adminNote && (
            <section className="mt-6 border border-border bg-shell p-5">
              <h2 className="text-sm font-medium text-ink">Yönetici Notu</h2>
              <p className="mt-2 text-xs text-ink-soft">{order.adminNote}</p>
            </section>
          )}
        </div>

        <AdminOrderControls
          orderId={order.id}
          currentStatus={order.status}
          currentCarrier={order.shipment?.carrier ?? null}
          currentTracking={order.shipment?.trackingNumber ?? null}
          currentNote={order.adminNote}
          canRefund={canRefund}
        />
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex gap-2">
      <dt className="w-28 shrink-0 text-ink-muted">{label}</dt>
      <dd className="text-ink-soft">{value}</dd>
    </div>
  );
}
