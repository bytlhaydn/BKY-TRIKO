"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ShoppingBag, X } from "lucide-react";

import { removeCartItem } from "@/app/actions/cart";
import { formatPrice } from "@/lib/money";

export type MiniCartLine = {
  itemId: string;
  productName: string;
  productSlug: string;
  size: string;
  color: string;
  imageUrl: string | null;
  quantity: number;
  lineTotal: number;
};

/**
 * SearchBox'taki panel açma/kapama deseniyle aynı: tıklayınca başlığın
 * altına panel açılır, dışarı tıklanınca veya Escape ile kapanır.
 */
export function MiniCart({
  lines,
  itemCount,
  subtotal,
}: {
  lines: MiniCartLine[];
  itemCount: number;
  subtotal: number;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    function onPointerDown(event: PointerEvent) {
      const target = event.target as Node;
      if (panelRef.current && !panelRef.current.contains(target)) {
        setOpen(false);
      }
    }

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("pointerdown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open]);

  function remove(itemId: string) {
    startTransition(async () => {
      await removeCartItem(itemId);
      router.refresh();
    });
  }

  return (
    <div ref={panelRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((previous) => !previous)}
        aria-expanded={open}
        aria-label={`Sepetim (${itemCount} ürün)`}
        className="relative rounded p-2 text-ink-soft transition-colors hover:bg-shell hover:text-ink"
      >
        <ShoppingBag className="size-5" strokeWidth={1.5} />
        {itemCount > 0 && (
          <span
            data-cart-count
            className="absolute -right-0.5 -top-0.5 flex size-[18px] items-center justify-center rounded-full bg-accent text-[0.625rem] font-medium text-white"
          >
            {itemCount > 9 ? "9+" : itemCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-full z-40 mt-2 w-80 border border-border bg-cream shadow-lg sm:w-96">
          {lines.length === 0 ? (
            <div className="p-6 text-center">
              <p className="text-sm text-ink-soft">Sepetiniz boş.</p>
              <Link
                href="/urunler"
                onClick={() => setOpen(false)}
                className="mt-3 inline-block text-sm text-brand-dark underline underline-offset-4"
              >
                Alışverişe başla
              </Link>
            </div>
          ) : (
            <>
              <ul className="max-h-80 overflow-y-auto">
                {lines.map((line) => (
                  <li
                    key={line.itemId}
                    className="flex gap-3 border-b border-border p-3 last:border-0"
                  >
                    <Link
                      href={`/urun/${line.productSlug}`}
                      onClick={() => setOpen(false)}
                      className="relative size-16 shrink-0 overflow-hidden bg-shell"
                    >
                      {line.imageUrl && (
                        <Image
                          src={line.imageUrl}
                          alt={line.productName}
                          fill
                          sizes="64px"
                          className="object-cover"
                        />
                      )}
                    </Link>

                    <div className="min-w-0 flex-1">
                      <Link
                        href={`/urun/${line.productSlug}`}
                        onClick={() => setOpen(false)}
                        className="line-clamp-1 text-sm text-ink hover:underline"
                      >
                        {line.productName}
                      </Link>
                      <p className="mt-0.5 text-xs text-ink-muted">
                        {line.color} · Beden {line.size} · {line.quantity} adet
                      </p>
                      <p className="mt-1 text-sm text-ink">{formatPrice(line.lineTotal)}</p>
                    </div>

                    <button
                      type="button"
                      onClick={() => remove(line.itemId)}
                      disabled={isPending}
                      aria-label="Sepetten kaldır"
                      className="self-start text-ink-muted hover:text-danger disabled:opacity-40"
                    >
                      <X className="size-4" strokeWidth={1.5} />
                    </button>
                  </li>
                ))}
              </ul>

              <div className="border-t border-border p-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-ink-muted">Ara toplam</span>
                  <span className="font-medium text-ink">{formatPrice(subtotal)}</span>
                </div>
                <Link
                  href="/sepet"
                  onClick={() => setOpen(false)}
                  className="mt-3 block w-full bg-brand-dark px-4 py-2.5 text-center text-sm text-white transition-colors hover:bg-brand-deep"
                >
                  Sepete Git
                </Link>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
