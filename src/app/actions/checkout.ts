"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { prisma } from "@/lib/prisma";
import { getCart, calculateCartTotals, unitPriceOf } from "@/lib/cart";
import { getCurrentUser } from "@/lib/dal";
import { validateCoupon } from "@/lib/coupons";
import { getShippingSettings, shippingCostFor } from "@/lib/settings";
import { getPaymentProvider, isPaymentConfigured } from "@/lib/payment";
import { checkoutSchema } from "@/lib/validations";
import { fromKurus, toKurus } from "@/lib/money";
import { generateOrderNumber } from "@/lib/utils";

export type CheckoutState = {
  error?: string;
  fieldErrors?: Record<string, string>;
};

/** iyzico alıcı IP'si ister; ters vekil arkasında gerçek IP başlıkta gelir. */
async function resolveClientIp() {
  const headerList = await headers();
  const forwarded = headerList.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return headerList.get("x-real-ip") ?? "127.0.0.1";
}

function collectFieldErrors(issues: { path: PropertyKey[]; message: string }[]) {
  const fieldErrors: Record<string, string> = {};
  for (const issue of issues) {
    const key = String(issue.path[0]);
    fieldErrors[key] ??= issue.message;
  }
  return fieldErrors;
}

/**
 * Kupon kodunu ödeme öncesi denetler ve indirimi gösterir.
 * Kesin kontrol sipariş oluşturulurken tekrar yapılır.
 */
export async function previewCoupon(code: string): Promise<{
  ok: boolean;
  discount?: number;
  message?: string;
}> {
  const cart = await getCart();
  const { subtotal, itemCount } = calculateCartTotals(cart);

  if (itemCount === 0) return { ok: false, message: "Sepetiniz boş." };

  const user = await getCurrentUser();
  const check = await validateCoupon(code, subtotal, user?.id);

  if (!check.ok) return { ok: false, message: check.message };
  return { ok: true, discount: check.discount };
}

export async function createOrderAndStartPayment(
  _prevState: CheckoutState,
  formData: FormData,
): Promise<CheckoutState> {
  if (!isPaymentConfigured()) {
    return {
      error:
        "Ödeme altyapısı henüz yapılandırılmamış. Lütfen mağaza yöneticisiyle iletişime geçin.",
    };
  }

  const parsed = checkoutSchema.safeParse({
    email: formData.get("email"),
    phone: formData.get("phone"),
    shippingFullName: formData.get("shippingFullName"),
    shippingCity: formData.get("shippingCity"),
    shippingDistrict: formData.get("shippingDistrict"),
    shippingAddress: formData.get("shippingAddress"),
    shippingPostalCode: formData.get("shippingPostalCode") ?? "",
    invoiceType: formData.get("invoiceType") ?? "INDIVIDUAL",
    billingSameAsShipping: formData.get("billingSameAsShipping") === "on",
    billingFullName: formData.get("billingFullName") ?? "",
    billingAddress: formData.get("billingAddress") ?? "",
    billingCity: formData.get("billingCity") ?? "",
    billingDistrict: formData.get("billingDistrict") ?? "",
    identityNumber: formData.get("identityNumber") ?? "",
    taxNumber: formData.get("taxNumber") ?? "",
    taxOffice: formData.get("taxOffice") ?? "",
    companyName: formData.get("companyName") ?? "",
    couponCode: formData.get("couponCode") ?? "",
    customerNote: formData.get("customerNote") ?? "",
    acceptTerms: formData.get("acceptTerms") === "on",
  });

  if (!parsed.success) {
    return { fieldErrors: collectFieldErrors(parsed.error.issues) };
  }

  const input = parsed.data;
  const user = await getCurrentUser();

  const cart = await getCart();
  const { lines, subtotal, itemCount } = calculateCartTotals(cart);

  if (!cart || itemCount === 0) {
    return { error: "Sepetiniz boş." };
  }

  // --- Stok son kontrolü ---
  for (const { item } of lines) {
    if (!item.variant.isActive || !item.variant.product.isActive) {
      return {
        error: `"${item.variant.product.name}" artık satışta değil. Lütfen sepetinizi güncelleyin.`,
      };
    }
    if (item.quantity > item.variant.stock) {
      return {
        error: `"${item.variant.product.name}" (${item.variant.color}, ${item.variant.size}) için yeterli stok yok. Kalan: ${item.variant.stock}`,
      };
    }
  }

  // --- Tutarlar ---
  let discount = 0;
  let couponId: string | null = null;
  let couponCode: string | null = null;

  if (input.couponCode) {
    const check = await validateCoupon(input.couponCode, subtotal, user?.id);
    if (!check.ok) {
      return { fieldErrors: { couponCode: check.message } };
    }
    discount = check.discount;
    couponId = check.couponId;
    couponCode = check.code;
  }

  const shippingSettings = await getShippingSettings();
  const discountedSubtotal = fromKurus(toKurus(subtotal) - toKurus(discount));
  const shippingCost = shippingCostFor(discountedSubtotal, shippingSettings);
  const total = fromKurus(toKurus(discountedSubtotal) + toKurus(shippingCost));

  if (toKurus(total) <= 0) {
    return { error: "Ödenecek tutar geçersiz. Lütfen sepetinizi kontrol edin." };
  }

  // --- Sipariş kaydı + stok rezervasyonu ---
  const orderNumber = generateOrderNumber();

  let order;
  try {
    order = await prisma.$transaction(async (tx) => {
      const created = await tx.order.create({
        data: {
          orderNumber,
          userId: user?.id ?? null,
          email: input.email,
          phone: input.phone,
          status: "PENDING",

          subtotal,
          discountAmount: discount,
          shippingCost,
          total,

          couponId,
          couponCode,

          shippingFullName: input.shippingFullName,
          shippingPhone: input.phone,
          shippingCity: input.shippingCity,
          shippingDistrict: input.shippingDistrict,
          shippingAddress: input.shippingAddress,
          shippingPostalCode: input.shippingPostalCode || null,

          invoiceType: input.invoiceType,
          billingSameAsShipping: input.billingSameAsShipping,
          billingFullName: input.billingSameAsShipping
            ? input.shippingFullName
            : input.billingFullName || null,
          billingAddress: input.billingSameAsShipping
            ? input.shippingAddress
            : input.billingAddress || null,
          billingCity: input.billingSameAsShipping
            ? input.shippingCity
            : input.billingCity || null,
          billingDistrict: input.billingSameAsShipping
            ? input.shippingDistrict
            : input.billingDistrict || null,

          identityNumber: input.identityNumber || null,
          taxNumber: input.taxNumber || null,
          taxOffice: input.taxOffice || null,
          companyName: input.companyName || null,

          customerNote: input.customerNote || null,

          items: {
            create: lines.map(({ item, unitPrice, lineTotal }) => ({
              variantId: item.variantId,
              productName: item.variant.product.name,
              variantSize: item.variant.size,
              variantColor: item.variant.color,
              sku: item.variant.sku,
              imageUrl: item.variant.product.images[0]?.url ?? null,
              unitPrice,
              quantity: item.quantity,
              totalPrice: lineTotal,
            })),
          },
        },
        include: { items: true },
      });

      // Stoğu şimdi düşüyoruz (rezervasyon). Ödeme başarısız olursa geri alınır.
      // Koşullu updateMany, iki müşterinin son ürünü aynı anda almasını engeller.
      for (const { item } of lines) {
        const updated = await tx.productVariant.updateMany({
          where: { id: item.variantId, stock: { gte: item.quantity } },
          data: { stock: { decrement: item.quantity } },
        });
        if (updated.count === 0) {
          throw new Error(
            `STOCK_CONFLICT:${item.variant.product.name} (${item.variant.color}, ${item.variant.size})`,
          );
        }
      }

      return created;
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (message.startsWith("STOCK_CONFLICT:")) {
      return {
        error: `${message.replace("STOCK_CONFLICT:", "")} için stok tükendi. Lütfen sepetinizi güncelleyin.`,
      };
    }
    return { error: "Sipariş oluşturulamadı. Lütfen tekrar deneyin." };
  }

  // --- Ödeme oturumu ---
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const provider = getPaymentProvider();

  const paymentResult = await provider.initializeCheckout({
    conversationId: order.id,
    basketId: order.orderNumber,
    // price = kalemler toplamı; indirim ve kargo paidPrice'a yansır.
    price: subtotal,
    paidPrice: total,
    callbackUrl: `${siteUrl}/api/odeme/callback`,
    buyer: {
      id: user?.id ?? `guest-${order.id}`,
      name: input.shippingFullName,
      surname: input.shippingFullName,
      email: input.email,
      phone: input.phone,
      identityNumber: input.identityNumber || null,
      registrationAddress: input.shippingAddress,
      city: input.shippingCity,
      ip: await resolveClientIp(),
      zipCode: input.shippingPostalCode || null,
    },
    shippingAddress: {
      contactName: input.shippingFullName,
      city: input.shippingCity,
      address: input.shippingAddress,
      zipCode: input.shippingPostalCode || null,
    },
    billingAddress: {
      contactName: input.billingSameAsShipping
        ? input.shippingFullName
        : input.billingFullName || input.shippingFullName,
      city: input.billingSameAsShipping
        ? input.shippingCity
        : input.billingCity || input.shippingCity,
      address: input.billingSameAsShipping
        ? input.shippingAddress
        : input.billingAddress || input.shippingAddress,
      zipCode: input.shippingPostalCode || null,
    },
    items: order.items.map((item) => ({
      id: item.id,
      name: item.productName,
      category: "Triko",
      price: Number(item.totalPrice),
    })),
  });

  await prisma.payment.create({
    data: {
      orderId: order.id,
      provider: provider.name,
      status: paymentResult.ok ? "PENDING" : "FAILED",
      amount: total,
      conversationId: order.id,
      paymentToken: paymentResult.ok ? paymentResult.token : null,
      errorMessage: paymentResult.ok ? null : paymentResult.errorMessage,
      rawResponse: JSON.parse(JSON.stringify(paymentResult.raw ?? null)),
    },
  });

  if (!paymentResult.ok) {
    // Ödeme başlatılamadı: rezerve edilen stoğu geri ver, siparişi iptal et.
    await releaseOrderStock(order.id);
    return {
      error: `Ödeme sayfası açılamadı: ${paymentResult.errorMessage}`,
    };
  }

  const target = paymentResult.paymentPageUrl;
  if (!target) {
    await releaseOrderStock(order.id);
    return { error: "Ödeme sayfası adresi alınamadı." };
  }

  redirect(target);
}

/** Siparişi iptal edip rezerve edilen stoğu geri yükler. */
export async function releaseOrderStock(orderId: string) {
  await prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({
      where: { id: orderId },
      include: { items: true },
    });

    // Yalnızca henüz ödenmemiş sipariş için stok iadesi yapılır.
    if (!order || order.status !== "PENDING") return;

    for (const item of order.items) {
      if (!item.variantId) continue;
      await tx.productVariant.update({
        where: { id: item.variantId },
        data: { stock: { increment: item.quantity } },
      });
    }

    await tx.order.update({
      where: { id: orderId },
      data: { status: "CANCELLED" },
    });
  });
}
