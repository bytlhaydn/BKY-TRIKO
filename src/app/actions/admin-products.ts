"use server";

import { revalidatePath } from "next/cache";

import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/dal";
import { productSchema, type ProductInput } from "@/lib/validations";
import { slugify } from "@/lib/utils";

export type ProductActionResult = {
  ok: boolean;
  message?: string;
  productId?: string;
  fieldErrors?: Record<string, string>;
};

/** Aynı slug varsa sonuna -2, -3 ekleyerek benzersizleştirir. */
async function uniqueSlug(base: string, excludeId?: string) {
  const root = slugify(base) || "urun";
  let candidate = root;
  let suffix = 1;

  while (true) {
    const existing = await prisma.product.findUnique({
      where: { slug: candidate },
      select: { id: true },
    });
    if (!existing || existing.id === excludeId) return candidate;
    suffix += 1;
    candidate = `${root}-${suffix}`;
  }
}

function collectErrors(issues: { path: PropertyKey[]; message: string }[]) {
  const fieldErrors: Record<string, string> = {};
  for (const issue of issues) {
    const key = issue.path.map(String).join(".");
    fieldErrors[key] ??= issue.message;
  }
  return fieldErrors;
}

export async function saveProduct(
  input: ProductInput,
  productId?: string,
): Promise<ProductActionResult> {
  await requireAdmin();

  const parsed = productSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, fieldErrors: collectErrors(parsed.error.issues) };
  }

  const data = parsed.data;

  // Aynı beden+renk ikilisi iki kez girilmiş olmasın (veritabanı da engeller
  // ama kullanıcıya anlaşılır mesaj vermek için önce burada bakıyoruz).
  const seen = new Set<string>();
  for (const variant of data.variants) {
    const key = `${variant.size.toLowerCase()}|${variant.color.toLowerCase()}`;
    if (seen.has(key)) {
      return {
        ok: false,
        message: `"${variant.color} / ${variant.size}" varyantı birden fazla kez girilmiş.`,
      };
    }
    seen.add(key);
  }

  const skus = data.variants.map((variant) => variant.sku.trim());
  if (new Set(skus).size !== skus.length) {
    return { ok: false, message: "Stok kodları (SKU) benzersiz olmalı." };
  }

  const slug = await uniqueSlug(data.slug || data.name, productId);

  const productData = {
    name: data.name,
    slug,
    description: data.description || null,
    categoryId: data.categoryId || null,
    basePrice: data.basePrice,
    comparePrice: data.comparePrice ?? null,
    material: data.material || null,
    careInstructions: data.careInstructions || null,
    modelInfo: data.modelInfo || null,
    isActive: data.isActive,
    isFeatured: data.isFeatured,
    metaTitle: data.metaTitle || null,
    metaDescription: data.metaDescription || null,
  };

  try {
    const saved = await prisma.$transaction(async (tx) => {
      const product = productId
        ? await tx.product.update({ where: { id: productId }, data: productData })
        : await tx.product.create({ data: productData });

      // --- Görseller: tamamen yeniden yazılır ---
      await tx.productImage.deleteMany({ where: { productId: product.id } });
      if (data.images.length > 0) {
        await tx.productImage.createMany({
          data: data.images.map((url, index) => ({
            productId: product.id,
            url,
            alt: data.name,
            sortOrder: index,
          })),
        });
      }

      // --- Varyantlar ---
      // Formdan gelmeyen varyantlar pasife çekilir, silinmez: geçmiş
      // siparişlerin varyant bağlantısı kopmasın.
      const keptIds = data.variants
        .map((variant) => variant.id)
        .filter((id): id is string => Boolean(id));

      await tx.productVariant.updateMany({
        where: { productId: product.id, id: { notIn: keptIds } },
        data: { isActive: false },
      });

      for (const variant of data.variants) {
        const variantData = {
          size: variant.size.trim(),
          color: variant.color.trim(),
          colorHex: variant.colorHex || null,
          sku: variant.sku.trim(),
          stock: variant.stock,
          priceOverride: variant.priceOverride ?? null,
          isActive: variant.isActive,
        };

        if (variant.id) {
          await tx.productVariant.update({
            where: { id: variant.id },
            data: variantData,
          });
        } else {
          await tx.productVariant.create({
            data: { ...variantData, productId: product.id },
          });
        }
      }

      return product;
    });

    revalidatePath("/yonetim/urunler");
    revalidatePath("/urunler");
    revalidatePath(`/urun/${saved.slug}`);
    revalidatePath("/", "layout");

    return { ok: true, productId: saved.id, message: "Ürün kaydedildi." };
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (message.includes("Unique constraint") && message.includes("sku")) {
      return { ok: false, message: "Bu stok kodu (SKU) başka bir üründe kullanılıyor." };
    }
    return { ok: false, message: "Ürün kaydedilemedi. Lütfen tekrar deneyin." };
  }
}

/**
 * Ürünü pasife çeker. Gerçekten silmiyoruz: geçmiş siparişlerdeki ürün
 * bağlantısı ve raporlar bozulmasın.
 */
export async function deactivateProduct(
  productId: string,
): Promise<ProductActionResult> {
  await requireAdmin();

  await prisma.product.update({
    where: { id: productId },
    data: { isActive: false },
  });

  revalidatePath("/yonetim/urunler");
  revalidatePath("/urunler");
  return { ok: true, message: "Ürün satıştan kaldırıldı." };
}

export async function activateProduct(
  productId: string,
): Promise<ProductActionResult> {
  await requireAdmin();

  await prisma.product.update({
    where: { id: productId },
    data: { isActive: true },
  });

  revalidatePath("/yonetim/urunler");
  revalidatePath("/urunler");
  return { ok: true, message: "Ürün yeniden satışa açıldı." };
}

/** Panelden hızlı stok güncellemesi. */
export async function updateVariantStock(
  variantId: string,
  stock: number,
): Promise<ProductActionResult> {
  await requireAdmin();

  if (!Number.isInteger(stock) || stock < 0) {
    return { ok: false, message: "Stok negatif olamaz." };
  }

  await prisma.productVariant.update({
    where: { id: variantId },
    data: { stock },
  });

  revalidatePath("/yonetim/urunler");
  return { ok: true, message: "Stok güncellendi." };
}
