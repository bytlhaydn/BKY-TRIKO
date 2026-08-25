"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";

import { formatPrice } from "@/lib/money";
import {
  getRecentlyViewed,
  recordRecentlyViewed,
  type RecentlyViewedItem,
} from "@/lib/recently-viewed";

/**
 * Mevcut ürünü tarayıcının localStorage'ına kaydeder ve daha önce
 * görüntülenmiş diğer ürünleri (bu ürün hariç) bir şerit halinde gösterir.
 * Veri yalnızca tarayıcıda tutulur, sunucuya gitmez - bu yüzden ilk
 * render'da boş döner (hydration uyuşmazlığı olmasın diye), liste mount
 * olduktan sonra dolar.
 */
export function RecentlyViewed({ current }: { current: RecentlyViewedItem }) {
  const [items, setItems] = useState<RecentlyViewedItem[] | null>(null);

  useEffect(() => {
    recordRecentlyViewed(current);
    setItems(getRecentlyViewed().filter((item) => item.slug !== current.slug));
    // current bir prop nesnesi; slug değişmediği sürece tekrar çalışmasın.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current.slug]);

  if (!items || items.length === 0) return null;

  return (
    <section className="mt-16 border-t border-border pt-10">
      <h2 className="font-display text-2xl text-ink">Son Görüntülenenler</h2>

      <div className="mt-6 flex gap-4 overflow-x-auto pb-2">
        {items.map((item) => (
          <Link
            key={item.slug}
            href={`/urun/${item.slug}`}
            className="w-36 shrink-0 sm:w-44"
          >
            <div className="relative aspect-[3/4] overflow-hidden bg-shell">
              {item.imageUrl && (
                <Image
                  src={item.imageUrl}
                  alt={item.name}
                  fill
                  sizes="176px"
                  className="object-cover"
                />
              )}
            </div>
            <p className="mt-2 line-clamp-1 text-sm text-ink">{item.name}</p>
            <p className="text-sm text-ink-muted">{formatPrice(item.price)}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}
