"use server";

import { revalidatePath } from "next/cache";

import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/dal";

export type AdminActionResult = { ok: boolean; message?: string };

export async function approveReview(reviewId: string): Promise<AdminActionResult> {
  await requireAdmin();

  const review = await prisma.review.update({
    where: { id: reviewId },
    data: { isApproved: true },
    select: { product: { select: { slug: true } } },
  });

  revalidatePath("/yonetim/yorumlar");
  revalidatePath(`/urun/${review.product.slug}`);
  return { ok: true, message: "Yorum onaylandı." };
}

export async function rejectReview(reviewId: string): Promise<AdminActionResult> {
  await requireAdmin();

  const review = await prisma.review.delete({
    where: { id: reviewId },
    select: { product: { select: { slug: true } } },
  });

  revalidatePath("/yonetim/yorumlar");
  revalidatePath(`/urun/${review.product.slug}`);
  return { ok: true, message: "Yorum reddedildi ve silindi." };
}
