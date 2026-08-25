"use client";

import { useState, useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, Minus, Plus, Trash2 } from "lucide-react";

import { removeCartItem, updateCartItemQuantity } from "@/app/actions/cart";
import { formatPrice } from "@/lib/money";

export type CartLine = {
  itemId: string;
  productName: string;
  productSlug: string;
  size: string;
  color: string;
  imageUrl: string | null;
  unitPrice: number;
  lineTotal: number;
  quantity: number;
  stock: number;
};

export function CartLineItem({ line }: { line: CartLine }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function changeQuantity(next: number) {
    setError(null);
    startTransition(async () => {
      const result = await updateCartItemQuantity(line.itemId, next);
      if (!result.ok) setError(result.message ?? "İşlem başarısız.");
      router.refresh();
    });
  }

  function remove() {
    setError(null);
    startTransition(async () => {
      const result = await removeCartItem(line.itemId);
      if (!result.ok) setError(result.message ?? "İşlem başarısız.");
      router.refresh();
    });
  }

  return (
    <li className="flex gap-4 border-b border-border py-5">
      <Link
        href={`/urun/${line.productSlug}`}
        className="relative size-24 shrink-0 overflow-hidden bg-shell sm:size-28"
      >
        {line.imageUrl && (
          <Image
            src={line.imageUrl}
            alt={line.productName}
            fill
            sizes="112px"
            className="object-cover"
          />
        )}
      </Link>

      <div className="flex flex-1 flex-col justify-between">
        <div className="flex justify-between gap-3">
          <div>
            <Link
              href={`/urun/${line.productSlug}`}
              className="text-sm font-medium text-ink hover:underline"
            >
              {line.productName}
            </Link>
            <p className="mt-1 text-xs text-ink-muted">
              {line.color} · Beden {line.size}
            </p>
            <p className="mt-1 text-xs text-ink-muted">
              Birim: {formatPrice(line.unitPrice)}
            </p>
          </div>

          <div className="text-right">
            <p className="text-sm text-ink">{formatPrice(line.lineTotal)}</p>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between">
          <div className="flex items-center border border-border">
            <button
              type="button"
              onClick={() => changeQuantity(line.quantity - 1)}
              disabled={isPending || line.quantity <= 1}
              className="p-2 text-ink-soft transition-colors hover:text-ink disabled:opacity-40"
              aria-label="Adeti azalt"
            >
              <Minus className="size-3.5" />
            </button>

            <span className="min-w-9 text-center text-sm" aria-live="polite">
              {isPending ? (
                <Loader2 className="mx-auto size-3.5 animate-spin" />
              ) : (
                line.quantity
              )}
            </span>

            <button
              type="button"
              onClick={() => changeQuantity(line.quantity + 1)}
              disabled={isPending || line.quantity >= Math.min(line.stock, 10)}
              className="p-2 text-ink-soft transition-colors hover:text-ink disabled:opacity-40"
              aria-label="Adeti artır"
            >
              <Plus className="size-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={remove}
            disabled={isPending}
            className="flex items-center gap-1.5 text-xs text-ink-muted transition-colors hover:text-danger"
          >
            <Trash2 className="size-3.5" />
            Kaldır
          </button>
        </div>

        {error && <p className="mt-2 text-xs text-danger">{error}</p>}
      </div>
    </li>
  );
}
