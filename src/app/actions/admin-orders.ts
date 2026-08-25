"use server";

import { revalidatePath } from "next/cache";

import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/dal";
import { getPaymentProvider } from "@/lib/payment";
import { toNumber, toKurus, fromKurus } from "@/lib/money";
import { sendMail, orderShippedMail } from "@/lib/mail";
import type { OrderStatus } from "@/generated/prisma/enums";

export type AdminActionResult = { ok: boolean; message?: string };

const ALLOWED_STATUSES: OrderStatus[] = [
  "PENDING",
  "PAID",
  "PREPARING",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
  "REFUNDED",
];

export async function updateOrderStatus(
  orderId: string,
  status: string,
): Promise<AdminActionResult> {
  await requireAdmin();

  if (!ALLOWED_STATUSES.includes(status as OrderStatus)) {
    return { ok: false, message: "Geçersiz sipariş durumu." };
  }

  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { items: true },
  });
  if (!order) return { ok: false, message: "Sipariş bulunamadı." };

  const nextStatus = status as OrderStatus;

  // İptale çekilen bir sipariş için rezerve edilen stok geri verilir.
  const shouldRestoreStock =
    nextStatus === "CANCELLED" &&
    order.status !== "CANCELLED" &&
    order.status !== "REFUNDED";

  await prisma.$transaction(async (tx) => {
    if (shouldRestoreStock) {
      for (const item of order.items) {
        if (!item.variantId) continue;
        await tx.productVariant.update({
          where: { id: item.variantId },
          data: { stock: { increment: item.quantity } },
        });
      }
    }

    await tx.order.update({
      where: { id: orderId },
      data: {
        status: nextStatus,
        // Kargoya verildi işaretlenirse gönderi kaydına da yansıt.
        ...(nextStatus === "SHIPPED"
          ? {
              shipment: {
                upsert: {
                  create: {
                    carrier: process.env.SHIPPING_PROVIDER ?? "manual",
                    status: "IN_TRANSIT",
                    shippedAt: new Date(),
                  },
                  update: { status: "IN_TRANSIT", shippedAt: new Date() },
                },
              },
            }
          : {}),
        ...(nextStatus === "DELIVERED"
          ? {
              shipment: {
                upsert: {
                  create: {
                    carrier: process.env.SHIPPING_PROVIDER ?? "manual",
                    status: "DELIVERED",
                    deliveredAt: new Date(),
                  },
                  update: { status: "DELIVERED", deliveredAt: new Date() },
                },
              },
            }
          : {}),
      },
    });
  });

  revalidatePath("/yonetim/siparisler");
  revalidatePath(`/yonetim/siparisler/${order.orderNumber}`);
  return { ok: true, message: "Sipariş durumu güncellendi." };
}

export async function saveTrackingInfo(
  orderId: string,
  carrier: string,
  trackingNumber: string,
): Promise<AdminActionResult> {
  await requireAdmin();

  const cleanCarrier = carrier.trim().toLowerCase();
  const cleanTracking = trackingNumber.trim();

  if (!cleanCarrier) return { ok: false, message: "Kargo firması seçin." };
  if (!cleanTracking) return { ok: false, message: "Takip numarası girin." };

  const order = await prisma.order.findUnique({
    where: { id: orderId },
    select: { orderNumber: true, email: true },
  });
  if (!order) return { ok: false, message: "Sipariş bulunamadı." };

  const trackingUrl = trackingUrlFor(cleanCarrier, cleanTracking);

  await prisma.shipment.upsert({
    where: { orderId },
    create: {
      orderId,
      carrier: cleanCarrier,
      trackingNumber: cleanTracking,
      trackingUrl,
      status: "IN_TRANSIT",
      shippedAt: new Date(),
    },
    update: {
      carrier: cleanCarrier,
      trackingNumber: cleanTracking,
      trackingUrl,
    },
  });

  await sendMail({
    to: order.email,
    subject: `Siparişiniz kargoya verildi - #${order.orderNumber}`,
    html: orderShippedMail({
      orderNumber: order.orderNumber,
      carrier: cleanCarrier,
      trackingNumber: cleanTracking,
      trackingUrl,
    }),
  });

  revalidatePath(`/yonetim/siparisler/${order.orderNumber}`);
  return { ok: true, message: "Kargo bilgisi kaydedildi." };
}

/** Kargo firmasının takip sayfası. API entegrasyonu gelene kadar yeterli. */
function trackingUrlFor(carrier: string, trackingNumber: string): string | null {
  switch (carrier) {
    case "aras":
      return `https://kargotakip.araskargo.com.tr/mainpage.aspx?code=${trackingNumber}`;
    case "yurtici":
      return `https://www.yurticikargo.com/tr/online-servisler/gonderi-sorgula?code=${trackingNumber}`;
    case "mng":
      return `https://kargotakip.mngkargo.com.tr/?takipNo=${trackingNumber}`;
    case "ptt":
      return `https://gonderitakip.ptt.gov.tr/Track/Verify?q=${trackingNumber}`;
    default:
      return null;
  }
}

/**
 * Siparişi iyzico üzerinden iade eder.
 *
 * iyzico iadeyi kalem (itemTransaction) bazında alır; bu bilgi ödeme
 * doğrulanırken saklanan ham yanıtta bulunur.
 */
export async function refundOrder(orderId: string): Promise<AdminActionResult> {
  await requireAdmin();

  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { payment: true },
  });

  if (!order) return { ok: false, message: "Sipariş bulunamadı." };
  if (!order.payment || order.payment.status !== "SUCCESS") {
    return { ok: false, message: "Bu siparişte tamamlanmış bir ödeme yok." };
  }
  if (order.status === "REFUNDED") {
    return { ok: false, message: "Bu sipariş zaten iade edilmiş." };
  }

  const raw = order.payment.rawResponse as
    | { itemTransactions?: { paymentTransactionId?: string; paidPrice?: string }[] }
    | null;

  const transactions = raw?.itemTransactions ?? [];

  if (transactions.length === 0) {
    return {
      ok: false,
      message:
        "İade için gerekli işlem kimlikleri kayıtta yok. İadeyi iyzico panelinden yapıp siparişi elle 'İade Edildi' olarak işaretleyin.",
    };
  }

  const provider = getPaymentProvider();
  let refundedKurus = 0;
  const failures: string[] = [];

  for (const transaction of transactions) {
    if (!transaction.paymentTransactionId) continue;

    const amount = toNumber(transaction.paidPrice);
    const result = await provider.refund(
      transaction.paymentTransactionId,
      amount,
      order.id,
    );

    if (result.ok) {
      refundedKurus += toKurus(result.refundedPrice);
    } else {
      failures.push(result.errorMessage);
    }
  }

  await prisma.payment.update({
    where: { id: order.payment.id },
    data: {
      refundedAmount: fromKurus(refundedKurus),
      status: failures.length === 0 ? "REFUNDED" : "PARTIALLY_REFUNDED",
    },
  });

  if (failures.length === 0) {
    // Tam iade: stok geri yüklenir ve sipariş iade olarak işaretlenir.
    await prisma.$transaction(async (tx) => {
      const items = await tx.orderItem.findMany({ where: { orderId } });
      for (const item of items) {
        if (!item.variantId) continue;
        await tx.productVariant.update({
          where: { id: item.variantId },
          data: { stock: { increment: item.quantity } },
        });
      }
      await tx.order.update({
        where: { id: orderId },
        data: { status: "REFUNDED" },
      });
    });
  }

  revalidatePath(`/yonetim/siparisler/${order.orderNumber}`);

  return failures.length === 0
    ? { ok: true, message: "İade tamamlandı." }
    : {
        ok: false,
        message: `Bazı kalemler iade edilemedi: ${failures.join(" | ")}`,
      };
}

export async function saveAdminNote(
  orderId: string,
  note: string,
): Promise<AdminActionResult> {
  await requireAdmin();

  const order = await prisma.order.update({
    where: { id: orderId },
    data: { adminNote: note.trim() || null },
    select: { orderNumber: true },
  });

  revalidatePath(`/yonetim/siparisler/${order.orderNumber}`);
  return { ok: true, message: "Not kaydedildi." };
}
