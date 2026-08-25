import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2 } from "lucide-react";

import { getOrderForViewer } from "@/lib/orders";
import { OrderDetail } from "@/components/order-detail";

export const metadata: Metadata = {
  title: "Siparişiniz Alındı",
  robots: { index: false },
};

export default async function OrderPage({
  params,
}: PageProps<"/siparis/[orderNumber]">) {
  const { orderNumber } = await params;
  const order = await getOrderForViewer(orderNumber);

  if (!order) notFound();

  const isPaid = order.status !== "PENDING" && order.status !== "CANCELLED";

  return (
    <div className="container-page py-12">
      {isPaid && (
        <div className="flex flex-col items-center border-b border-border pb-10 text-center">
          <CheckCircle2 className="size-12 text-success" strokeWidth={1.25} />
          <h1 className="mt-4 font-display text-3xl text-ink">
            Siparişiniz alındı
          </h1>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-ink-soft">
            Teşekkür ederiz. Sipariş özetini{" "}
            <strong className="text-ink">{order.email}</strong> adresine
            gönderdik. Kargoya verildiğinde tekrar bilgilendireceğiz.
          </p>
        </div>
      )}

      <div className="mt-10">
        <OrderDetail order={order} />
      </div>

      <div className="mt-10 flex justify-center">
        <Link
          href="/urunler"
          className="border border-ink px-7 py-3.5 text-sm tracking-wide text-ink transition-colors hover:bg-ink hover:text-cream"
        >
          Alışverişe Devam Et
        </Link>
      </div>
    </div>
  );
}
