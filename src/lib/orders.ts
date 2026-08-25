import "server-only";

import { cookies } from "next/headers";

import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/dal";

/**
 * Ödeme sonrası kısa ömürlü erişim çerezi. Misafir siparişlerinde onay
 * sayfasını yalnızca ödemeyi yapan kişinin görmesini sağlar.
 */
export const ORDER_ACCESS_COOKIE = "bky_order";

const orderInclude = {
  items: true,
  payment: true,
  shipment: true,
  invoice: true,
} as const;

/**
 * Siparişi yetki kontrolüyle getirir.
 *
 * Erişim koşulu: siparişin sahibi olan üye, ödeme sonrası erişim çerezi
 * taşıyan misafir ya da admin. Aksi halde null döner.
 */
export async function getOrderForViewer(orderNumber: string) {
  const order = await prisma.order.findUnique({
    where: { orderNumber },
    include: orderInclude,
  });

  if (!order) return null;

  const user = await getCurrentUser();

  if (user?.role === "ADMIN") return order;
  if (user && order.userId === user.id) return order;

  const cookieStore = await cookies();
  if (cookieStore.get(ORDER_ACCESS_COOKIE)?.value === order.id) return order;

  return null;
}

/** Misafir sipariş takibi: sipariş no + e-posta eşleşmesi. */
export async function findOrderByNumberAndEmail(
  orderNumber: string,
  email: string,
) {
  return prisma.order.findFirst({
    where: {
      orderNumber: orderNumber.trim().toUpperCase(),
      email: email.trim().toLowerCase(),
    },
    include: orderInclude,
  });
}

