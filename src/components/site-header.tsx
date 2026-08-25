import Image from "next/image";
import Link from "next/link";
import { Heart, User } from "lucide-react";

import { prisma } from "@/lib/prisma";
import { getCart, calculateCartTotals } from "@/lib/cart";
import { getCurrentUser } from "@/lib/dal";
import { MobileNav } from "@/components/mobile-nav";
import { SearchBox } from "@/components/search-box";
import { HeaderShell } from "@/components/header-shell";
import { MiniCart, type MiniCartLine } from "@/components/mini-cart";

export async function SiteHeader() {
  const [categories, cart, user] = await Promise.all([
    prisma.category.findMany({
      where: { isActive: true, parentId: null },
      orderBy: { sortOrder: "asc" },
      select: { id: true, name: true, slug: true },
    }),
    getCart(),
    getCurrentUser(),
  ]);

  const { lines, subtotal, itemCount } = calculateCartTotals(cart);
  const miniCartLines: MiniCartLine[] = lines.map(({ item, lineTotal }) => ({
    itemId: item.id,
    productName: item.variant.product.name,
    productSlug: item.variant.product.slug,
    size: item.variant.size,
    color: item.variant.color,
    imageUrl: item.variant.product.images[0]?.url ?? null,
    quantity: item.quantity,
    lineTotal,
  }));

  return (
    <HeaderShell>
      {/* Duyuru şeridi. Yükseklik sabit (h-9): hero, başlığın altına tam
          oturabilmek için bu ölçüyü biliyor olmalı. */}
      <div
        data-announcement
        className="flex h-9 items-center bg-brand-dark text-white transition-colors duration-500"
      >
        <p className="container-page text-center text-xs tracking-wide">
          1.500 TL ve üzeri siparişlerde kargo bedava
        </p>
      </div>

      <div className="container-page flex h-16 items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <MobileNav categories={categories} isAdmin={user?.role === "ADMIN"} />

          <Link href="/" className="flex items-center gap-2.5" aria-label="BKY Triko ana sayfa">
            <Image
              src="/images/logo.jpeg"
              alt=""
              width={44}
              height={44}
              priority
              className="size-10 rounded-full sm:size-11"
            />
            <span className="font-display text-xs tracking-[0.22em] text-ink sm:text-sm sm:tracking-[0.28em]">
              BKY TRİKO
            </span>
          </Link>
        </div>

        <nav aria-label="Kategoriler" className="hidden md:block">
          <ul className="flex items-center gap-7 text-sm">
            <li>
              <Link
                href="/urunler"
                className="text-ink-soft transition-colors hover:text-ink"
              >
                Tüm Ürünler
              </Link>
            </li>
            {categories.map((category) => (
              <li key={category.id}>
                <Link
                  href={`/kategori/${category.slug}`}
                  className="text-ink-soft transition-colors hover:text-ink"
                >
                  {category.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-1">
          <div className="hidden sm:block">
            <SearchBox />
          </div>

          <Link
            href={user ? (user.role === "ADMIN" ? "/yonetim" : "/hesabim") : "/giris"}
            className="rounded p-2 text-ink-soft transition-colors hover:bg-shell hover:text-ink"
            aria-label={user ? (user.role === "ADMIN" ? "Yönetim Paneli" : "Hesabım") : "Giriş yap"}
          >
            <User className="size-5" strokeWidth={1.5} />
          </Link>

          {user?.role !== "ADMIN" && (
            <Link
              href="/hesabim/favoriler"
              className="hidden rounded p-2 text-ink-soft transition-colors hover:bg-shell hover:text-ink sm:block"
              aria-label="Favorilerim"
            >
              <Heart className="size-5" strokeWidth={1.5} />
            </Link>
          )}

          <MiniCart lines={miniCartLines} itemCount={itemCount} subtotal={subtotal} />
        </div>
      </div>
    </HeaderShell>
  );
}
