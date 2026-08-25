"use client";

import { useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { approveReview, rejectReview } from "@/app/actions/admin-reviews";
import { StarRating } from "@/components/star-rating";
import { cn } from "@/lib/utils";

export type AdminReviewRow = {
  id: string;
  rating: number;
  comment: string | null;
  isApproved: boolean;
  createdAt: string;
  userName: string;
  userEmail: string;
  productName: string;
  productSlug: string;
};

export function AdminReviewManager({ reviews }: { reviews: AdminReviewRow[] }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function approve(id: string) {
    startTransition(async () => {
      await approveReview(id);
      router.refresh();
    });
  }

  function reject(id: string) {
    startTransition(async () => {
      await rejectReview(id);
      router.refresh();
    });
  }

  if (reviews.length === 0) {
    return <p className="text-sm text-ink-soft">Henüz yorum yok.</p>;
  }

  return (
    <ul className="space-y-3">
      {reviews.map((review) => (
        <li
          key={review.id}
          className={cn(
            "border p-4",
            review.isApproved ? "border-border bg-shell" : "border-warning/40 bg-warning/5",
          )}
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <StarRating rating={review.rating} size="size-3.5" />
                {!review.isApproved && (
                  <span className="border border-warning/40 bg-cream px-1.5 py-0.5 text-[0.65rem] font-medium uppercase tracking-wide text-warning">
                    Onay bekliyor
                  </span>
                )}
              </div>
              <p className="mt-1.5 text-sm text-ink">
                <Link
                  href={`/urun/${review.productSlug}`}
                  target="_blank"
                  className="font-medium hover:underline"
                >
                  {review.productName}
                </Link>{" "}
                <span className="text-ink-muted">
                  · {review.userName} ({review.userEmail})
                </span>
              </p>
              {review.comment && (
                <p className="mt-1.5 text-sm text-ink-soft">{review.comment}</p>
              )}
              <p className="mt-1.5 text-xs text-ink-muted">
                {new Intl.DateTimeFormat("tr-TR", { dateStyle: "medium", timeStyle: "short" }).format(
                  new Date(review.createdAt),
                )}
              </p>
            </div>

            <div className="flex shrink-0 gap-2">
              {!review.isApproved && (
                <button
                  type="button"
                  onClick={() => approve(review.id)}
                  disabled={isPending}
                  className="border border-success/40 bg-cream px-3 py-1.5 text-xs text-success transition-colors hover:bg-success/10 disabled:opacity-50"
                >
                  Onayla
                </button>
              )}
              <button
                type="button"
                onClick={() => reject(review.id)}
                disabled={isPending}
                className="border border-danger/40 bg-cream px-3 py-1.5 text-xs text-danger transition-colors hover:bg-danger/10 disabled:opacity-50"
              >
                {review.isApproved ? "Sil" : "Reddet"}
              </button>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
