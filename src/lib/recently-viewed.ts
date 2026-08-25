"use client";

const STORAGE_KEY = "bky_recently_viewed";
const MAX_ITEMS = 8;

export type RecentlyViewedItem = {
  slug: string;
  name: string;
  price: number;
  imageUrl: string | null;
};

/**
 * Sunucu tarafında (ör. öneri algoritması) değil, sadece tarayıcıda tutulur.
 * Ürün verisini o an görüntülenen haliyle saklıyoruz - sonradan fiyat
 * değişirse burada eski fiyat görünebilir, kabul edilebilir bir ödünleşim
 * (aksi halde her render'da slug listesini sunucuya sorup tekrar veri
 * çekmek gerekirdi).
 */
export function getRecentlyViewed(): RecentlyViewedItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function recordRecentlyViewed(item: RecentlyViewedItem) {
  try {
    const existing = getRecentlyViewed().filter((entry) => entry.slug !== item.slug);
    const next = [item, ...existing].slice(0, MAX_ITEMS);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // localStorage kapalı/dolu olabilir (gizli sekme vb.) - sessizce yoksay.
  }
}
