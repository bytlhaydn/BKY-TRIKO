"use server";

import { revalidatePath } from "next/cache";

import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/dal";
import { categorySchema, couponSchema } from "@/lib/validations";
import { slugify } from "@/lib/utils";

export type CatalogActionResult = {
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

// ---------------------------------------------------------------------------
// Kategoriler
// ---------------------------------------------------------------------------

async function uniqueCategorySlug(base: string, excludeId?: string) {
  const root = slugify(base) || "kategori";
  let candidate = root;
  let suffix = 1;

  while (true) {
    const existing = await prisma.category.findUnique({
      where: { slug: candidate },
      select: { id: true },
    });
    if (!existing || existing.id === excludeId) return candidate;
    suffix += 1;
    candidate = `${root}-${suffix}`;
  }
}

export async function saveCategory(
  formData: FormData,
  categoryId?: string,
): Promise<CatalogActionResult> {
  await requireAdmin();

  const parsed = categorySchema.safeParse({
    name: formData.get("name"),
    slug: formData.get("slug") ?? "",
    description: formData.get("description") ?? "",
    imageUrl: formData.get("imageUrl") ?? "",
    sortOrder: formData.get("sortOrder") ?? 0,
    isActive: formData.get("isActive") === "on",
  });

  if (!parsed.success) {
    return { ok: false, fieldErrors: collectErrors(parsed.error.issues) };
  }

  const data = parsed.data;
  const slug = await uniqueCategorySlug(data.slug || data.name, categoryId);

  const payload = {
    name: data.name,
    slug,
    description: data.description || null,
    imageUrl: data.imageUrl || null,
    sortOrder: data.sortOrder,
    isActive: data.isActive,
  };

  if (categoryId) {
    await prisma.category.update({ where: { id: categoryId }, data: payload });
  } else {
    await prisma.category.create({ data: payload });
  }

  revalidatePath("/yonetim/kategoriler");
  revalidatePath("/", "layout");
  return { ok: true, message: "Kategori kaydedildi." };
}

export async function deleteCategory(
  categoryId: string,
): Promise<CatalogActionResult> {
  await requireAdmin();

  const productCount = await prisma.product.count({ where: { categoryId } });
  if (productCount > 0) {
    return {
      ok: false,
      message: `Bu kategoride ${productCount} ürün var. Önce ürünleri başka kategoriye taşıyın.`,
    };
  }

  await prisma.category.delete({ where: { id: categoryId } });

  revalidatePath("/yonetim/kategoriler");
  revalidatePath("/", "layout");
  return { ok: true, message: "Kategori silindi." };
}

// ---------------------------------------------------------------------------
// Kuponlar
// ---------------------------------------------------------------------------

export async function saveCoupon(
  formData: FormData,
  couponId?: string,
): Promise<CatalogActionResult> {
  await requireAdmin();

  const rawStart = formData.get("startsAt");
  const rawEnd = formData.get("endsAt");

  const parsed = couponSchema.safeParse({
    code: formData.get("code"),
    type: formData.get("type"),
    value: formData.get("value"),
    minOrderAmount: formData.get("minOrderAmount") || null,
    maxDiscount: formData.get("maxDiscount") || null,
    usageLimit: formData.get("usageLimit") || null,
    perUserLimit: formData.get("perUserLimit") || null,
    startsAt: rawStart ? String(rawStart) : null,
    endsAt: rawEnd ? String(rawEnd) : null,
    isActive: formData.get("isActive") === "on",
  });

  if (!parsed.success) {
    return { ok: false, fieldErrors: collectErrors(parsed.error.issues) };
  }

  const data = parsed.data;

  const payload = {
    code: data.code,
    type: data.type,
    value: data.value,
    minOrderAmount: data.minOrderAmount ?? null,
    maxDiscount: data.maxDiscount ?? null,
    usageLimit: data.usageLimit ?? null,
    perUserLimit: data.perUserLimit ?? null,
    startsAt: data.startsAt ?? null,
    endsAt: data.endsAt ?? null,
    isActive: data.isActive,
  };

  try {
    if (couponId) {
      await prisma.coupon.update({ where: { id: couponId }, data: payload });
    } else {
      await prisma.coupon.create({ data: payload });
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (message.includes("Unique constraint")) {
      return { ok: false, fieldErrors: { code: "Bu kupon kodu zaten var." } };
    }
    return { ok: false, message: "Kupon kaydedilemedi." };
  }

  revalidatePath("/yonetim/kuponlar");
  return { ok: true, message: "Kupon kaydedildi." };
}

export async function toggleCoupon(
  couponId: string,
  isActive: boolean,
): Promise<CatalogActionResult> {
  await requireAdmin();

  await prisma.coupon.update({
    where: { id: couponId },
    data: { isActive },
  });

  revalidatePath("/yonetim/kuponlar");
  return { ok: true, message: isActive ? "Kupon aktifleştirildi." : "Kupon durduruldu." };
}

// ---------------------------------------------------------------------------
// Ayarlar
// ---------------------------------------------------------------------------

const ALLOWED_SETTING_KEYS = [
  "free_shipping_threshold",
  "default_shipping_cost",
  "store_phone",
  "store_email",
  "store_legal_name",
  "store_address",
  "store_tax_id",
] as const;

export async function saveSettings(
  formData: FormData,
): Promise<CatalogActionResult> {
  await requireAdmin();

  const updates: { key: string; value: string }[] = [];

  for (const key of ALLOWED_SETTING_KEYS) {
    const raw = formData.get(key);
    if (raw === null) continue;

    const value = String(raw).trim();

    // Tutar alanları sayı olmalı; yanlış değer kargo hesabını bozar.
    if (key === "free_shipping_threshold" || key === "default_shipping_cost") {
      const numeric = Number(value.replace(",", "."));
      if (!Number.isFinite(numeric) || numeric < 0) {
        return {
          ok: false,
          fieldErrors: { [key]: "Geçerli bir tutar girin." },
        };
      }
      updates.push({ key, value: String(numeric) });
      continue;
    }

    updates.push({ key, value });
  }

  for (const setting of updates) {
    await prisma.setting.upsert({
      where: { key: setting.key },
      update: { value: setting.value },
      create: setting,
    });
  }

  revalidatePath("/yonetim/ayarlar");
  revalidatePath("/", "layout");
  return { ok: true, message: "Ayarlar kaydedildi." };
}
