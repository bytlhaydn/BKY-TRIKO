"use server";

import { revalidatePath } from "next/cache";

import { prisma } from "@/lib/prisma";
import { getCart, getOrCreateCart } from "@/lib/cart";
import { addToCartSchema } from "@/lib/validations";

export type CartActionResult = {
  ok: boolean;
  message?: string;
};

/** Sepet değişince header rozeti ve sepet sayfası tazelensin. */
function revalidateCartViews() {
  revalidatePath("/sepet");
  revalidatePath("/", "layout");
}

export async function addToCart(
  variantId: string,
  quantity: number,
): Promise<CartActionResult> {
  const parsed = addToCartSchema.safeParse({ variantId, quantity });
  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "Geçersiz istek" };
  }

  const variant = await prisma.productVariant.findUnique({
    where: { id: parsed.data.variantId },
    select: {
      id: true,
      stock: true,
      isActive: true,
      product: { select: { isActive: true, name: true } },
    },
  });

  if (!variant || !variant.isActive || !variant.product.isActive) {
    return { ok: false, message: "Bu ürün şu anda satışta değil." };
  }

  const cart = await getOrCreateCart();

  const existingItem = await prisma.cartItem.findUnique({
    where: { cartId_variantId: { cartId: cart.id, variantId: variant.id } },
    select: { quantity: true },
  });

  const requestedTotal = (existingItem?.quantity ?? 0) + parsed.data.quantity;

  // Stok kontrolü sepetteki mevcut adet dahil edilerek yapılır.
  if (requestedTotal > variant.stock) {
    return {
      ok: false,
      message:
        variant.stock === 0
          ? "Bu seçenek tükendi."
          : `Bu seçenekten en fazla ${variant.stock} adet ekleyebilirsiniz.`,
    };
  }

  await prisma.cartItem.upsert({
    where: { cartId_variantId: { cartId: cart.id, variantId: variant.id } },
    update: { quantity: requestedTotal },
    create: {
      cartId: cart.id,
      variantId: variant.id,
      quantity: parsed.data.quantity,
    },
  });

  revalidateCartViews();
  return { ok: true, message: "Ürün sepete eklendi." };
}

export async function updateCartItemQuantity(
  itemId: string,
  quantity: number,
): Promise<CartActionResult> {
  if (!Number.isInteger(quantity) || quantity < 0 || quantity > 10) {
    return { ok: false, message: "Geçersiz adet." };
  }

  const cart = await getCart();
  if (!cart) return { ok: false, message: "Sepet bulunamadı." };

  // Satırın gerçekten bu sepete ait olduğunu doğrula.
  const item = cart.items.find((cartItem) => cartItem.id === itemId);
  if (!item) return { ok: false, message: "Ürün sepetinizde bulunamadı." };

  if (quantity === 0) {
    await prisma.cartItem.delete({ where: { id: item.id } });
    revalidateCartViews();
    return { ok: true, message: "Ürün sepetten çıkarıldı." };
  }

  if (quantity > item.variant.stock) {
    return {
      ok: false,
      message: `Bu seçenekten en fazla ${item.variant.stock} adet alabilirsiniz.`,
    };
  }

  await prisma.cartItem.update({
    where: { id: item.id },
    data: { quantity },
  });

  revalidateCartViews();
  return { ok: true };
}

export async function removeCartItem(itemId: string): Promise<CartActionResult> {
  const cart = await getCart();
  if (!cart) return { ok: false, message: "Sepet bulunamadı." };

  const item = cart.items.find((cartItem) => cartItem.id === itemId);
  if (!item) return { ok: false, message: "Ürün sepetinizde bulunamadı." };

  await prisma.cartItem.delete({ where: { id: item.id } });
  revalidateCartViews();
  return { ok: true, message: "Ürün sepetten çıkarıldı." };
}
