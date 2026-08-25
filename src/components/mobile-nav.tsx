"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";

import { SearchBox } from "@/components/search-box";

type Category = { id: string; name: string; slug: string };

export function MobileNav({
  categories,
  isAdmin = false,
}: {
  categories: Category[];
  isAdmin?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  // Sayfa değişince menü açık kalmasın
  useEffect(() => setOpen(false), [pathname]);

  // Menü açıkken arka planın kaymasını engelle
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="rounded p-2 text-ink-soft transition-colors hover:bg-shell hover:text-ink md:hidden"
        aria-label="Menüyü aç"
        aria-expanded={open}
      >
        <Menu className="size-5" strokeWidth={1.5} />
      </button>

      {open && (
        <div className="fixed inset-0 z-50 md:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-ink/40"
            onClick={() => setOpen(false)}
            aria-label="Menüyü kapat"
          />

          <div className="absolute inset-y-0 left-0 flex w-72 max-w-[85%] flex-col bg-cream shadow-xl">
            <div className="flex items-center justify-between border-b border-border px-5 py-4">
              <Image
                src="/images/logo.jpeg"
                alt="BKY Triko"
                width={40}
                height={40}
                className="size-9 rounded-full"
              />
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded p-1.5 text-ink-soft hover:bg-shell hover:text-ink"
                aria-label="Menüyü kapat"
              >
                <X className="size-5" strokeWidth={1.5} />
              </button>
            </div>

            <div className="border-b border-border p-5">
              <SearchBox variant="inline" onSearch={() => setOpen(false)} />
            </div>

            <nav aria-label="Kategoriler" className="flex-1 overflow-y-auto p-5">
              <ul className="space-y-1">
                <li>
                  <Link
                    href="/urunler"
                    className="block rounded px-3 py-2.5 text-sm text-ink hover:bg-shell"
                  >
                    Tüm Ürünler
                  </Link>
                </li>
                {categories.map((category) => (
                  <li key={category.id}>
                    <Link
                      href={`/kategori/${category.slug}`}
                      className="block rounded px-3 py-2.5 text-sm text-ink hover:bg-shell"
                    >
                      {category.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="border-t border-border p-5">
              <Link
                href={isAdmin ? "/yonetim" : "/hesabim"}
                className="block rounded px-3 py-2.5 text-sm text-ink-soft hover:bg-shell"
              >
                {isAdmin ? "Yönetim Paneli" : "Hesabım"}
              </Link>
              <Link
                href="/siparis-takip"
                className="block rounded px-3 py-2.5 text-sm text-ink-soft hover:bg-shell"
              >
                Sipariş Takibi
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
