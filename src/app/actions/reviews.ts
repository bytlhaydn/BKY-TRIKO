"use server";

import { revalidatePath } from "next/cache";

import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/dal";
import { reviewSchema } from "@/lib/validations";

export type ReviewActionResult = {
  ok: boolean;
  message?: string;
  fieldErrors?: Record<string, string>;
};

/**
 * Yorum gönderir/günceller. Onaydan geçene kadar (isApproved) sitede
 * görünmez - bu yüzden her yeni gönderimde/düzenlemede yeniden false'a
 * çekilir, aksi halde bir kez onaylanan yorum düzenlenip spam'e
 * dönüştürülebilir.
 */
export async function submitReview(
  formData: FormData,
): Promise<ReviewActionResult> {
  const user = await requireAuth();

  const parsed = reviewSchema.safeParse({
    productId: formData.get("productId"),
    rating: formData.get("rating"),
    comment: formData.get("comment"),
  });

  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0]);
      fieldErrors[key] ??= issue.message;
    }
    return { ok: false, fieldErrors };
  }

  const { productId, rating, comment } = parsed.data;

  const product = await prisma.product.findUnique({
    where: { id: productId, isActive: true },
    select: { id: true, slug: true },
  });
  if (!product) return { ok: false, message: "Ürün bulunamadı." };

  await prisma.review.upsert({
    where: { productId_userId: { productId, userId: user.id } },
    update: { rating, comment: comment || null, isApproved: false },
    create: { productId, userId: user.id, rating, comment: comment || null },
  });

  revalidatePath(`/urun/${product.slug}`);
  return {
    ok: true,
    message: "Değerlendirmeniz alındı. Onaylandıktan sonra sitede görünecek.",
  };
}

export async function deleteOwnReview(reviewId: string): Promise<ReviewActionResult> {
  const user = await requireAuth();

  const review = await prisma.review.findUnique({
    where: { id: reviewId },
    select: { id: true, userId: true, product: { select: { slug: true } } },
  });
  if (!review || review.userId !== user.id) {
    return { ok: false, message: "Yorum bulunamadı." };
  }

  await prisma.review.delete({ where: { id: reviewId } });
  revalidatePath(`/urun/${review.product.slug}`);
  return { ok: true };
}
