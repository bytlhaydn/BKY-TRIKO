import "server-only";

import { cache } from "react";
import { cookies } from "next/headers";

import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/dal";
import { toKurus, fromKurus } from "@/lib/money";

export const CART_COOKIE = "bky_cart";
const CART_COOKIE_MAX_AGE = 60 * 60 * 24 * 30; // 30 gün

/**
 * Sepet iki şekilde bağlanır: üye ise userId, misafir ise çerezdeki sessionId.
 *
 * Not: Next.js'te render sırasında çerez YAZILAMAZ. Bu yüzden sepeti oluşturan
 * getOrCreateCart yalnızca server action / route handler içinden çağrılmalı;
 * sayfa render'ı sadece okuyan getCart'ı kullanır.
 */

const cartInclude = {
  items: {
    orderBy: { createdAt: "asc" },
    include: {
      variant: {
        include: {
          product: {
            include: {
              images: { orderBy: { sortOrder: "asc" }, take: 1 },
            },
          },
        },
      },
    },
  },
} as const;

async function readCartSessionId() {
  const cookieStore = await cookies();
  return cookieStore.get(CART_COOKIE)?.value ?? null;
}

/** Sadece okur; sepet yoksa null döner. Sayfa render'ında güvenle kullanılır. */
export const getCart = cache(async () => {
  const user = await getCurrentUser();

  if (user) {
    return prisma.cart.findUnique({
      where: { userId: user.id },
      include: cartInclude,
    });
  }

  const sessionId = await readCartSessionId();
  if (!sessionId) return null;

  return prisma.cart.findUnique({
    where: { sessionId },
    include: cartInclude,
  });
});

/**
 * Sepeti bulur, yoksa oluşturur. Çerez yazdığı için yalnızca server action
 * veya route handler içinden çağrılabilir.
 */
export async function getOrCreateCart() {
  const user = await getCurrentUser();

  if (user) {
    const existing = await prisma.cart.findUnique({ where: { userId: user.id } });
    if (existing) return existing;
    return prisma.cart.create({ data: { userId: user.id } });
  }

  const cookieStore = await cookies();
  const sessionId = cookieStore.get(CART_COOKIE)?.value;

  if (sessionId) {
    const existing = await prisma.cart.findUnique({ where: { sessionId } });
    if (existing) return existing;
  }

  const newSessionId = crypto.randomUUID();
  const cart = await prisma.cart.create({ data: { sessionId: newSessionId } });

  cookieStore.set(CART_COOKIE, newSessionId, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: CART_COOKIE_MAX_AGE,
    path: "/",
  });

  return cart;
}

export type CartWithItems = NonNullable<Awaited<ReturnType<typeof getCart>>>;

/** Sepetteki toplam ürün adedi - header rozetinde gösterilir. */
export async function getCartItemCount() {
  const cart = await getCart();
  if (!cart) return 0;
  return cart.items.reduce((total, item) => total + item.quantity, 0);
}

/** Bir satırın birim fiyatı: varyant fiyatı varsa o, yoksa ürün fiyatı. */
export function unitPriceOf(item: CartWithItems["items"][number]) {
  return item.variant.priceOverride ?? item.variant.product.basePrice;
}

/**
 * Sepet toplamlarını kuruş aritmetiğiyle hesaplar.
 * Kargo ve indirim checkout aşamasında ayrıca uygulanır.
 */
export function calculateCartTotals(cart: CartWithItems | null) {
  if (!cart || cart.items.length === 0) {
    return { itemCount: 0, subtotal: 0, lines: [] };
  }

  const lines = cart.items.map((item) => {
    const unitKurus = toKurus(unitPriceOf(item));
    return {
      item,
      unitPrice: fromKurus(unitKurus),
      lineTotal: fromKurus(unitKurus * item.quantity),
    };
  });

  const subtotalKurus = lines.reduce(
    (total, line) => total + toKurus(line.lineTotal),
    0,
  );

  return {
    itemCount: cart.items.reduce((total, item) => total + item.quantity, 0),
    subtotal: fromKurus(subtotalKurus),
    lines,
  };
}

/**
 * Misafirken doldurulan sepeti giriş sonrası üyenin sepetine taşır.
 * Aynı varyant iki sepette de varsa adetler toplanır.
 */
export async function mergeGuestCartIntoUser(userId: string) {
  const cookieStore = await cookies();
  const sessionId = cookieStore.get(CART_COOKIE)?.value;
  if (!sessionId) return;

  const guestCart = await prisma.cart.findUnique({
    where: { sessionId },
    include: { items: true },
  });
  if (!guestCart || guestCart.items.length === 0) return;

  const userCart =
    (await prisma.cart.findUnique({ where: { userId } })) ??
    (await prisma.cart.create({ data: { userId } }));

  for (const item of guestCart.items) {
    await prisma.cartItem.upsert({
      where: {
        cartId_variantId: { cartId: userCart.id, variantId: item.variantId },
      },
      update: { quantity: { increment: item.quantity } },
      create: {
        cartId: userCart.id,
        variantId: item.variantId,
        quantity: item.quantity,
      },
    });
  }

  await prisma.cart.delete({ where: { id: guestCart.id } });
  cookieStore.delete(CART_COOKIE);
}
