"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Search, X } from "lucide-react";

/**
 * Ürün araması. Sorguyu /urunler sayfasına `q` parametresiyle taşır.
 *
 * variant="panel"  : başlıktaki büyüteç. Tıklanınca başlığın ALTINA tam
 *                    genişlikte bir panel açılır. Kutuyu ikonun yerine
 *                    koymuyoruz; yoksa yanındaki ikonlar kayıyor ve ortada
 *                    başıboş bir dikdörtgen belirmiş gibi görünüyordu.
 * variant="inline" : mobil menü içindeki sabit arama kutusu.
 */
export function SearchBox({
  variant = "panel",
  onSearch,
}: {
  variant?: "panel" | "inline";
  onSearch?: () => void;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const inputRef = useRef<HTMLInputElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const [open, setOpen] = useState(false);
  const [value, setValue] = useState(searchParams.get("q") ?? "");

  // Sayfa değişince panel açık kalmasın.
  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();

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
    // Panel dışına tıklayınca kapansın; tıklama başlığa da ulaşmalı diye
    // capture kullanmıyoruz.
    window.addEventListener("pointerdown", onPointerDown);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open]);

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const query = value.trim();
    if (!query) return;

    router.push(`/urunler?q=${encodeURIComponent(query)}`);
    setOpen(false);
    onSearch?.();
  }

  const field = (
    <div className="flex flex-1 items-center gap-2 border border-border-strong bg-cream px-3 focus-within:border-brand-dark focus-within:ring-1 focus-within:ring-brand-dark">
      <Search className="size-4 shrink-0 text-ink-muted" strokeWidth={1.5} />
      <input
        ref={inputRef}
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder="Kazak, hırka, yelek..."
        aria-label="Ürün ara"
        className="min-w-0 flex-1 bg-transparent py-2.5 text-sm text-ink outline-none placeholder:text-ink-muted"
      />
    </div>
  );

  if (variant === "inline") {
    return (
      <form onSubmit={submit} role="search" className="flex w-full gap-2">
        {field}
        <button
          type="submit"
          className="bg-brand-dark px-4 text-sm text-white transition-colors hover:bg-brand-deep"
        >
          Ara
        </button>
      </form>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((previous) => !previous)}
        aria-expanded={open}
        aria-label="Ürün ara"
        className="rounded p-2 text-ink-soft transition-colors hover:bg-shell hover:text-ink"
      >
        {open ? (
          <X className="size-5" strokeWidth={1.5} />
        ) : (
          <Search className="size-5" strokeWidth={1.5} />
        )}
      </button>

      {open && (
        <div
          ref={panelRef}
          data-search-panel
          className="absolute inset-x-0 top-full border-b border-border bg-cream shadow-lg"
        >
          <form
            onSubmit={submit}
            role="search"
            className="container-page flex items-center gap-2 py-3"
          >
            {field}
            <button
              type="submit"
              className="bg-brand-dark px-5 py-2.5 text-sm text-white transition-colors hover:bg-brand-deep"
            >
              Ara
            </button>
          </form>
        </div>
      )}
    </>
  );
}
