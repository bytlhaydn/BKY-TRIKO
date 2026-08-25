"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, Loader2, ShoppingBag } from "lucide-react";

import { addToCart } from "@/app/actions/cart";
import { formatPrice } from "@/lib/money";
import { cn } from "@/lib/utils";

export type PanelVariant = {
  id: string;
  size: string;
  color: string;
  colorHex: string | null;
  stock: number;
  price: number;
};

const SIZE_ORDER = ["XS", "S", "M", "L", "XL", "XXL", "STD"];

function sortSizes(a: string, b: string) {
  const indexA = SIZE_ORDER.indexOf(a.toUpperCase());
  const indexB = SIZE_ORDER.indexOf(b.toUpperCase());
  if (indexA === -1 && indexB === -1) return a.localeCompare(b, "tr");
  if (indexA === -1) return 1;
  if (indexB === -1) return -1;
  return indexA - indexB;
}

export function ProductPurchasePanel({
  variants,
  basePrice,
  comparePrice,
}: {
  variants: PanelVariant[];
  basePrice: number;
  comparePrice: number | null;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const colors = useMemo(
    () =>
      Array.from(
        new Map(
          variants.map((variant) => [
            variant.color,
            { name: variant.color, hex: variant.colorHex },
          ]),
        ).values(),
      ),
    [variants],
  );

  // İlk açılışta stoğu olan bir rengi seçili getir.
  const [selectedColor, setSelectedColor] = useState(() => {
    const inStock = variants.find((variant) => variant.stock > 0);
    return inStock?.color ?? colors[0]?.name ?? "";
  });
  const [selectedSize, setSelectedSize] = useState<string | null>(null);

  const sizesForColor = useMemo(
    () =>
      variants
        .filter((variant) => variant.color === selectedColor)
        .sort((a, b) => sortSizes(a.size, b.size)),
    [variants, selectedColor],
  );

  const selectedVariant = sizesForColor.find(
    (variant) => variant.size === selectedSize,
  );

  const displayPrice = selectedVariant?.price ?? basePrice;
  const isOutOfStock = variants.every((variant) => variant.stock === 0);

  function handleColorChange(color: string) {
    setSelectedColor(color);
    setSelectedSize(null); // renk değişince beden seçimi geçersiz
    setFeedback(null);
  }

  function handleAddToCart() {
    if (!selectedVariant) {
      setFeedback({ type: "error", message: "Lütfen beden seçin." });
      return;
    }

    startTransition(async () => {
      const result = await addToCart(selectedVariant.id, 1);
      setFeedback({
        type: result.ok ? "success" : "error",
        message: result.message ?? (result.ok ? "Sepete eklendi." : "Bir hata oluştu."),
      });
      if (result.ok) router.refresh();
    });
  }

  return (
    <div>
      <div className="flex items-baseline gap-3">
        <span className="font-display text-2xl text-ink">
          {formatPrice(displayPrice)}
        </span>
        {comparePrice && comparePrice > displayPrice && (
          <span className="text-sm text-ink-muted line-through">
            {formatPrice(comparePrice)}
          </span>
        )}
      </div>

      {/* --- Renk --- */}
      <fieldset className="mt-8">
        <legend className="eyebrow">
          Renk: <span className="text-ink-soft">{selectedColor}</span>
        </legend>
        <div className="mt-3 flex flex-wrap gap-2.5">
          {colors.map((color) => {
            const hasStock = variants.some(
              (variant) => variant.color === color.name && variant.stock > 0,
            );
            const isSelected = color.name === selectedColor;

            return (
              <button
                key={color.name}
                type="button"
                onClick={() => handleColorChange(color.name)}
                aria-pressed={isSelected}
                title={hasStock ? color.name : `${color.name} (tükendi)`}
                className={cn(
                  "relative size-9 rounded-full border transition",
                  isSelected
                    ? "border-ink ring-2 ring-ink ring-offset-2 ring-offset-cream"
                    : "border-border hover:border-ink-muted",
                  !hasStock && "opacity-40",
                )}
                style={{ backgroundColor: color.hex ?? "#cbd5cd" }}
              >
                <span className="sr-only">{color.name}</span>
              </button>
            );
          })}
        </div>
      </fieldset>

      {/* --- Beden --- */}
      <fieldset className="mt-7">
        <legend className="eyebrow">Beden</legend>
        <div className="mt-3 flex flex-wrap gap-2">
          {sizesForColor.map((variant) => {
            const isSelected = variant.size === selectedSize;
            const disabled = variant.stock === 0;

            return (
              <button
                key={variant.id}
                type="button"
                disabled={disabled}
                onClick={() => {
                  setSelectedSize(variant.size);
                  setFeedback(null);
                }}
                aria-pressed={isSelected}
                className={cn(
                  "min-w-14 border px-4 py-2.5 text-sm transition",
                  isSelected
                    ? "border-ink bg-ink text-cream"
                    : "border-border text-ink hover:border-ink",
                  disabled &&
                    "cursor-not-allowed border-border text-ink-muted line-through hover:border-border",
                )}
              >
                {variant.size}
              </button>
            );
          })}
        </div>

        {selectedVariant && selectedVariant.stock <= 3 && (
          <p className="mt-3 text-xs text-accent">
            Son {selectedVariant.stock} adet
          </p>
        )}
      </fieldset>

      {/* --- Sepete ekle --- */}
      <button
        type="button"
        onClick={handleAddToCart}
        disabled={isPending || isOutOfStock}
        className={cn(
          "mt-8 flex w-full items-center justify-center gap-2 px-6 py-4 text-sm tracking-wide transition-colors",
          isOutOfStock
            ? "cursor-not-allowed bg-linen text-ink-muted"
            : "bg-brand-dark text-white hover:bg-brand-deep disabled:opacity-70",
        )}
      >
        {isPending ? (
          <>
            <Loader2 className="size-4 animate-spin" />
            Ekleniyor...
          </>
        ) : isOutOfStock ? (
          "Tükendi"
        ) : (
          <>
            <ShoppingBag className="size-4" strokeWidth={1.5} />
            Sepete Ekle
          </>
        )}
      </button>

      {feedback && (
        <p
          role="status"
          className={cn(
            "mt-3 flex items-center gap-1.5 text-sm",
            feedback.type === "success" ? "text-success" : "text-danger",
          )}
        >
          {feedback.type === "success" && <Check className="size-4" />}
          {feedback.message}
        </p>
      )}
    </div>
  );
}
