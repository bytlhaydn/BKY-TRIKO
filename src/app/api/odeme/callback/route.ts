import { NextResponse, type NextRequest } from "next/server";

import { prisma } from "@/lib/prisma";
import { getPaymentProvider } from "@/lib/payment";
import { releaseOrderStock } from "@/app/actions/checkout";
import { CART_COOKIE } from "@/lib/cart";
import { ORDER_ACCESS_COOKIE } from "@/lib/orders";
import { sendMail, orderConfirmationMail } from "@/lib/mail";

/**
 * iyzico, ödeme bitince kullanıcının tarayıcısını buraya POST ile yönlendirir.
 *
 * Gelen veriye güvenilmez: token ile sağlayıcıya "bu ödeme gerçekten başarılı
 * mı?" diye tekrar sorulur (verifyCheckout). Aynı callback birden çok kez
 * gelebileceği için akış idempotent tutulur.
 */

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

function redirectTo(path: string) {
  return NextResponse.redirect(new URL(path, siteUrl), { status: 303 });
}

export async function POST(request: NextRequest) {
  let token: string | null = null;

  try {
    const formData = await request.formData();
    token = String(formData.get("token") ?? "");
  } catch {
    return redirectTo("/odeme/sonuc?durum=hata");
  }

  if (!token) return redirectTo("/odeme/sonuc?durum=hata");

  const payment = await prisma.payment.findFirst({
    where: { paymentToken: token },
    include: {
      order: {
        select: {
          id: true,
          orderNumber: true,
          status: true,
          couponId: true,
          userId: true,
          email: true,
        },
      },
    },
  });

  if (!payment?.order) {
    return redirectTo("/odeme/sonuc?durum=bulunamadi");
  }

  const { order } = payment;

  // Daha önce işlenmişse tekrar işleme; doğrudan sonucu göster.
  if (order.status !== "PENDING") {
    return redirectTo(
      order.status === "CANCELLED"
        ? "/odeme/sonuc?durum=basarisiz"
        : `/siparis/${order.orderNumber}`,
    );
  }

  const provider = getPaymentProvider();
  const result = await provider.verifyCheckout(token, payment.conversationId);

  if (!result.ok) {
    await prisma.payment.update({
      where: { id: payment.id },
      data: {
        status: "FAILED",
        errorMessage: result.errorMessage,
        rawResponse: JSON.parse(JSON.stringify(result.raw ?? null)),
      },
    });

    // Ödeme alınamadı: rezerve edilen stok geri verilir.
    await releaseOrderStock(order.id);

    return redirectTo(
      `/odeme/sonuc?durum=basarisiz&mesaj=${encodeURIComponent(result.errorMessage)}`,
    );
  }

  // --- Ödeme başarılı ---
  await prisma.$transaction(async (tx) => {
    await tx.payment.update({
      where: { id: payment.id },
      data: {
        status: "SUCCESS",
        paymentId: result.paymentId,
        installment: result.installment,
        cardFamily: result.cardFamily,
        cardLastFour: result.cardLastFour,
        paidAt: new Date(),
        rawResponse: JSON.parse(JSON.stringify(result.raw ?? null)),
      },
    });

    await tx.order.update({
      where: { id: order.id },
      data: { status: "PAID" },
    });

    if (order.couponId) {
      await tx.coupon.update({
        where: { id: order.couponId },
        data: { usedCount: { increment: 1 } },
      });
    }
  });

  await clearCustomerCart(request, order.userId);
  await sendOrderConfirmationMail(order.id, order.email);

  const response = redirectTo(`/siparis/${order.orderNumber}`);
  response.cookies.delete(CART_COOKIE);

  // Misafir siparişinde onay sayfasını yalnızca ödemeyi yapan görebilsin.
  // Sipariş numarası tahmin edilerek başkasının siparişi açılamaz.
  response.cookies.set(ORDER_ACCESS_COOKIE, order.id, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24,
    path: "/",
  });

  return response;
}

/** Ödeme sonrası müşterinin sepetini siler (üye veya misafir). */
async function clearCustomerCart(request: NextRequest, userId: string | null) {
  const sessionId = request.cookies.get(CART_COOKIE)?.value;

  const conditions = [
    ...(userId ? [{ userId }] : []),
    ...(sessionId ? [{ sessionId }] : []),
  ];

  // Koşul yoksa hiç sorgu atma - boş bir filtre tüm sepetleri silerdi.
  if (conditions.length === 0) return;

  await prisma.cart.deleteMany({ where: { OR: conditions } });
}

/**
 * Ödeme onay e-postası gönderir.
 *
 * Best-effort: gönderim başarısız olsa da sipariş zaten PAID durumunda,
 * müşteriyi hata sayfasına atmaya gerek yok - sendMail() zaten hatayı
 * yutup false döner.
 */
async function sendOrderConfirmationMail(orderId: string, email: string) {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    select: {
      orderNumber: true,
      subtotal: true,
      discountAmount: true,
      shippingCost: true,
      total: true,
      shippingFullName: true,
      shippingAddress: true,
      shippingDistrict: true,
      shippingCity: true,
      items: {
        select: {
          productName: true,
          variantSize: true,
          variantColor: true,
          quantity: true,
          totalPrice: true,
        },
      },
    },
  });
  if (!order) return;

  await sendMail({
    to: email,
    subject: `Siparişiniz alındı - #${order.orderNumber}`,
    html: orderConfirmationMail(order),
  });
}

/** Kullanıcı ödeme sayfasından geri dönerse GET ile gelebilir. */
export async function GET() {
  return redirectTo("/sepet");
}
