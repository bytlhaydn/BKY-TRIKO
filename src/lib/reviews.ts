import "server-only";

import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/dal";

/** Onaylı yorumlar + ortalama puan + (varsa) giriş yapmış kullanıcının kendi yorumu. */
export async function getProductReviews(productId: string) {
  const user = await getCurrentUser();

  const [approved, ownReview, aggregate] = await Promise.all([
    prisma.review.findMany({
      where: { productId, isApproved: true },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        rating: true,
        comment: true,
        createdAt: true,
        user: { select: { name: true } },
      },
    }),
    user
      ? prisma.review.findUnique({
          where: { productId_userId: { productId, userId: user.id } },
          select: { id: true, rating: true, comment: true, isApproved: true },
        })
      : null,
    prisma.review.aggregate({
      where: { productId, isApproved: true },
      _avg: { rating: true },
      _count: true,
    }),
  ]);

  return {
    reviews: approved,
    ownReview,
    averageRating: aggregate._avg.rating ?? 0,
    reviewCount: aggregate._count,
    isLoggedIn: Boolean(user),
  };
}
