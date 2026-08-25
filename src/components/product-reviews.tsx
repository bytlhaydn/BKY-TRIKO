"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Star } from "lucide-react";

import { submitReview, deleteOwnReview } from "@/app/actions/reviews";
import { StarRating } from "@/components/star-rating";
import { cn } from "@/lib/utils";

type Review = {
  id: string;
  rating: number;
  comment: string | null;
  createdAt: Date;
  user: { name: string };
};

export function ProductReviews({
  productId,
  reviews,
  averageRating,
  reviewCount,
  ownReview,
  isLoggedIn,
}: {
  productId: string;
  reviews: Review[];
  averageRating: number;
  reviewCount: number;
  ownReview: { id: string; rating: number; comment: string | null; isApproved: boolean } | null;
  isLoggedIn: boolean;
}) {
  return (
    <section className="mt-16 border-t border-border pt-10">
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="font-display text-2xl text-ink">Değerlendirmeler</h2>
        {reviewCount > 0 && (
          <div className="flex items-center gap-2">
            <StarRating rating={averageRating} />
            <span className="text-sm text-ink-muted">
              {averageRating.toFixed(1)} · {reviewCount} değerlendirme
            </span>
          </div>
        )}
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_20rem]">
        <div>
          {reviews.length === 0 ? (
            <p className="text-sm text-ink-soft">
              Bu ürün için henüz onaylanmış bir değerlendirme yok.
            </p>
          ) : (
            <ul className="space-y-6">
              {reviews.map((review) => (
                <li key={review.id} className="border-b border-border pb-6 last:border-0">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-ink">{review.user.name}</p>
                    <StarRating rating={review.rating} size="size-3.5" />
                  </div>
                  <p className="mt-1 text-xs text-ink-muted">
                    {new Intl.DateTimeFormat("tr-TR", { dateStyle: "long" }).format(
                      review.createdAt,
                    )}
                  </p>
                  {review.comment && (
                    <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                      {review.comment}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>

        <div>
          {isLoggedIn ? (
            <ReviewForm productId={productId} ownReview={ownReview} />
          ) : (
            <div className="border border-border bg-shell p-5">
              <p className="text-sm text-ink-soft">
                Değerlendirme yapmak için giriş yapmalısınız.
              </p>
              <Link
                href="/giris"
                className="mt-3 inline-block text-sm text-brand-dark underline underline-offset-4"
              >
                Giriş yap
              </Link>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function ReviewForm({
  productId,
  ownReview,
}: {
  productId: string;
  ownReview: { id: string; rating: number; comment: string | null; isApproved: boolean } | null;
}) {
  const router = useRouter();
  const [rating, setRating] = useState(ownReview?.rating ?? 0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState(ownReview?.comment ?? "");
  const [isPending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<{ ok: boolean; message: string } | null>(null);

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setFeedback(null);

    startTransition(async () => {
      const formData = new FormData();
      formData.set("productId", productId);
      formData.set("rating", String(rating));
      formData.set("comment", comment);

      const result = await submitReview(formData);
      setFeedback({
        ok: result.ok,
        message:
          result.message ?? result.fieldErrors?.rating ?? "Değerlendirme gönderilemedi.",
      });
      if (result.ok) router.refresh();
    });
  }

  function handleDelete() {
    if (!ownReview) return;
    startTransition(async () => {
      await deleteOwnReview(ownReview.id);
      setRating(0);
      setComment("");
      setFeedback(null);
      router.refresh();
    });
  }

  return (
    <div className="border border-border bg-shell p-5">
      <h3 className="text-sm font-medium text-ink">
        {ownReview ? "Değerlendirmenizi düzenleyin" : "Değerlendirme yazın"}
      </h3>

      {ownReview && !ownReview.isApproved && (
        <p className="mt-2 text-xs text-warning">
          Değerlendirmeniz onay bekliyor, sitede henüz görünmüyor.
        </p>
      )}

      <form onSubmit={handleSubmit} className="mt-4 space-y-4">
        <div className="flex gap-1" onMouseLeave={() => setHoverRating(0)}>
          {Array.from({ length: 5 }, (_, index) => {
            const value = index + 1;
            const filled = value <= (hoverRating || rating);
            return (
              <button
                key={value}
                type="button"
                onClick={() => setRating(value)}
                onMouseEnter={() => setHoverRating(value)}
                aria-label={`${value} yıldız`}
                className="p-0.5"
              >
                <Star
                  className={cn(
                    "size-6",
                    filled ? "fill-brand-dark text-brand-dark" : "text-border-strong",
                  )}
                  strokeWidth={1.5}
                />
              </button>
            );
          })}
        </div>

        <textarea
          value={comment}
          onChange={(event) => setComment(event.target.value)}
          rows={4}
          maxLength={1000}
          placeholder="Ürün hakkındaki görüşleriniz (opsiyonel)"
          className="w-full border border-border bg-cream px-3 py-2.5 text-sm outline-none focus:border-ink"
        />

        {feedback && (
          <p className={cn("text-sm", feedback.ok ? "text-success" : "text-danger")}>
            {feedback.message}
          </p>
        )}

        <div className="flex items-center gap-3">
          <button
            type="submit"
            disabled={isPending || rating === 0}
            className="bg-brand-dark px-5 py-2.5 text-sm text-white transition-colors hover:bg-brand-deep disabled:opacity-60"
          >
            {isPending ? "Gönderiliyor..." : ownReview ? "Güncelle" : "Gönder"}
          </button>

          {ownReview && (
            <button
              type="button"
              onClick={handleDelete}
              disabled={isPending}
              className="text-sm text-ink-muted hover:text-danger"
            >
              Sil
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
