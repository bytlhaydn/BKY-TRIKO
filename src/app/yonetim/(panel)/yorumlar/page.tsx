import { prisma } from "@/lib/prisma";
import {
  AdminReviewManager,
  type AdminReviewRow,
} from "@/components/admin-review-manager";

export default async function AdminReviewsPage() {
  const reviews = await prisma.review.findMany({
    orderBy: [{ isApproved: "asc" }, { createdAt: "desc" }],
    select: {
      id: true,
      rating: true,
      comment: true,
      isApproved: true,
      createdAt: true,
      user: { select: { name: true, email: true } },
      product: { select: { name: true, slug: true } },
    },
  });

  const rows: AdminReviewRow[] = reviews.map((review) => ({
    id: review.id,
    rating: review.rating,
    comment: review.comment,
    isApproved: review.isApproved,
    createdAt: review.createdAt.toISOString(),
    userName: review.user.name,
    userEmail: review.user.email,
    productName: review.product.name,
    productSlug: review.product.slug,
  }));

  const pendingCount = rows.filter((row) => !row.isApproved).length;

  return (
    <div>
      <h1 className="font-display text-2xl text-ink">Yorumlar</h1>
      <p className="mt-1 text-sm text-ink-muted">
        {pendingCount > 0
          ? `${pendingCount} yorum onay bekliyor.`
          : "Onay bekleyen yorum yok."}
      </p>

      <div className="mt-6">
        <AdminReviewManager reviews={rows} />
      </div>
    </div>
  );
}
