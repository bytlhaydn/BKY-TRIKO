"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Heart, Loader2 } from "lucide-react";

import { toggleFavorite } from "@/app/actions/account";
import { cn } from "@/lib/utils";

/**
 * variant="icon"  : ürün kartı üzerinde küçük kalp
 * variant="button": ürün detayında metinli buton
 *
 * Giriş yapılmamışsa sunucu tarafı reddeder ve kullanıcı giriş sayfasına
 * yönlendirilir; dönüşte bulunduğu sayfaya geri gelir.
 */
export function FavoriteButton({
  productId,
  initialFavorited,
  variant = "icon",
  returnTo,
}: {
  productId: string;
  initialFavorited: boolean;
  variant?: "icon" | "button";
  returnTo?: string;
}) {
  const router = useRouter();
  const [favorited, setFavorited] = useState(initialFavorited);
  const [isPending, startTransition] = useTransition();

  function handleClick(event: React.MouseEvent) {
    // Kart tıklaması ürün sayfasına gitmesin.
    event.preventDefault();
    event.stopPropagation();

    startTransition(async () => {
      const result = await toggleFavorite(productId);

      if (!result.ok) {
        router.push(
          returnTo ? `/giris?devam=${encodeURIComponent(returnTo)}` : "/giris",
        );
        return;
      }

      setFavorited(Boolean(result.favorited));
      router.refresh();
    });
  }

  const label = favorited ? "Favorilerden çıkar" : "Favorilere ekle";

  if (variant === "button") {
    return (
      <button
        type="button"
        onClick={handleClick}
        disabled={isPending}
        aria-pressed={favorited}
        className={cn(
          "flex w-full items-center justify-center gap-2 border px-6 py-3.5 text-sm tracking-wide transition-colors disabled:opacity-60",
          favorited
            ? "border-accent bg-accent/5 text-accent"
            : "border-ink text-ink hover:bg-ink hover:text-cream",
        )}
      >
        {isPending ? (
          <Loader2 className="size-4 animate-spin" />
        ) : (
          <Heart
            className="size-4"
            strokeWidth={1.5}
            fill={favorited ? "currentColor" : "none"}
          />
        )}
        {label}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={isPending}
      aria-pressed={favorited}
      aria-label={label}
      title={label}
      className={cn(
        "absolute right-2.5 top-2.5 z-10 rounded-full p-2 backdrop-blur transition-colors",
        favorited
          ? "bg-cream/90 text-accent"
          : "bg-cream/70 text-ink-soft hover:bg-cream hover:text-accent",
      )}
    >
      {isPending ? (
        <Loader2 className="size-4 animate-spin" />
      ) : (
        <Heart
          className="size-4"
          strokeWidth={1.5}
          fill={favorited ? "currentColor" : "none"}
        />
      )}
    </button>
  );
}
