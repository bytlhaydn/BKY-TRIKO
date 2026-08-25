import "server-only";

import { headers } from "next/headers";

/**
 * Bellek içi sabit pencereli rate limiter.
 *
 * Redis yok, tek instance'lık bir mağaza sitesi için yeterli - sunucu her
 * yeniden başladığında sayaçlar sıfırlanır. Çoklu instance'a (ör. birden
 * fazla sunucu/serverless) geçilirse paylaşımlı bir mağazaya (Redis vb.)
 * taşınmalı.
 */
const buckets = new Map<string, { count: number; resetAt: number }>();

// Map sınırsız büyümesin diye süresi geçmiş kayıtlar ara sıra temizlenir.
let lastSweep = Date.now();
function sweep(now: number) {
  if (now - lastSweep < 5 * 60 * 1000) return;
  lastSweep = now;
  for (const [key, bucket] of buckets) {
    if (bucket.resetAt < now) buckets.delete(key);
  }
}

/** `key` için limit aşılmışsa false döner. */
export function checkRateLimit(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  sweep(now);

  const bucket = buckets.get(key);
  if (!bucket || bucket.resetAt < now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }

  if (bucket.count >= limit) return false;
  bucket.count += 1;
  return true;
}

/**
 * İstemci IP'si. Proxy arkasında (Vercel, nginx vb.) x-forwarded-for'un ilk
 * değeri gerçek istemci; kendi altyapınızda ters proxy yoksa bu header
 * sahtelenebilir, ama tek sunuculu bir kurulumda elimizdeki en iyi sinyal bu.
 */
export async function getClientIp(): Promise<string> {
  const headerList = await headers();
  const forwardedFor = headerList.get("x-forwarded-for");
  if (forwardedFor) return forwardedFor.split(",")[0]!.trim();
  return headerList.get("x-real-ip") ?? "unknown";
}
