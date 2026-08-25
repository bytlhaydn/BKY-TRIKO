"use server";

import { revalidatePath } from "next/cache";

import { prisma } from "@/lib/prisma";
import { requireAuth, getCurrentUser } from "@/lib/dal";
import { addressSchema } from "@/lib/validations";

export type AccountActionResult = {
  ok: boolean;
  message?: string;
  fieldErrors?: Record<string, string>;
};

function collectErrors(issues: { path: PropertyKey[]; message: string }[]) {
  const fieldErrors: Record<string, string> = {};
  for (const issue of issues) {
    const key = String(issue.path[0]);
    fieldErrors[key] ??= issue.message;
  }
  return fieldErrors;
}

export async function saveAddress(
  formData: FormData,
  addressId?: string,
): Promise<AccountActionResult> {
  const user = await requireAuth("/hesabim/adresler");

  const parsed = addressSchema.safeParse({
    title: formData.get("title"),
    fullName: formData.get("fullName"),
    phone: formData.get("phone"),
    city: formData.get("city"),
    district: formData.get("district"),
    neighborhood: formData.get("neighborhood") ?? "",
    addressLine: formData.get("addressLine"),
    postalCode: formData.get("postalCode") ?? "",
    isDefault: formData.get("isDefault") === "on",
  });

  if (!parsed.success) {
    return { ok: false, fieldErrors: collectErrors(parsed.error.issues) };
  }

  const data = parsed.data;

  // Düzenlemede adresin bu kullanıcıya ait olduğunu doğrula.
  if (addressId) {
    const owned = await prisma.address.findFirst({
      where: { id: addressId, userId: user.id },
      select: { id: true },
    });
    if (!owned) return { ok: false, message: "Adres bulunamadı." };
  }

  await prisma.$transaction(async (tx) => {
    // Varsayılan işaretlendiyse diğerlerinin işaretini kaldır.
    if (data.isDefault) {
      await tx.address.updateMany({
        where: { userId: user.id },
        data: { isDefault: false },
      });
    }

    const payload = {
      title: data.title,
      fullName: data.fullName,
      phone: data.phone,
      city: data.city,
      district: data.district,
      neighborhood: data.neighborhood || null,
      addressLine: data.addressLine,
      postalCode: data.postalCode || null,
      isDefault: data.isDefault,
    };

    if (addressId) {
      await tx.address.update({ where: { id: addressId }, data: payload });
    } else {
      await tx.address.create({ data: { ...payload, userId: user.id } });
    }
  });

  revalidatePath("/hesabim/adresler");
  return { ok: true, message: "Adres kaydedildi." };
}

export async function deleteAddress(
  addressId: string,
): Promise<AccountActionResult> {
  const user = await requireAuth("/hesabim/adresler");

  const deleted = await prisma.address.deleteMany({
    where: { id: addressId, userId: user.id },
  });

  if (deleted.count === 0) {
    return { ok: false, message: "Adres bulunamadı." };
  }

  revalidatePath("/hesabim/adresler");
  return { ok: true, message: "Adres silindi." };
}

/** Ürünü favorilere ekler veya çıkarır. */
export async function toggleFavorite(
  productId: string,
): Promise<AccountActionResult & { favorited?: boolean }> {
  const user = await getCurrentUser();
  if (!user) {
    return { ok: false, message: "Favorilere eklemek için giriş yapmalısınız." };
  }

  const existing = await prisma.favorite.findUnique({
    where: { userId_productId: { userId: user.id, productId } },
    select: { id: true },
  });

  if (existing) {
    await prisma.favorite.delete({ where: { id: existing.id } });
    revalidatePath("/hesabim/favoriler");
    return { ok: true, favorited: false, message: "Favorilerden çıkarıldı." };
  }

  await prisma.favorite.create({ data: { userId: user.id, productId } });
  revalidatePath("/hesabim/favoriler");
  return { ok: true, favorited: true, message: "Favorilere eklendi." };
}
