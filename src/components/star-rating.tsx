import { Star } from "lucide-react";

import { cn } from "@/lib/utils";

/** Salt okunur yıldız gösterimi - ürün kartı, ürün sayfası başlığı vb. */
export function StarRating({
  rating,
  size = "size-4",
}: {
  rating: number;
  size?: string;
}) {
  return (
    <div className="flex items-center gap-0.5" aria-hidden>
      {Array.from({ length: 5 }, (_, index) => (
        <Star
          key={index}
          className={cn(
            size,
            index < Math.round(rating) ? "fill-brand-dark text-brand-dark" : "text-border-strong",
          )}
          strokeWidth={1.5}
        />
      ))}
    </div>
  );
}
