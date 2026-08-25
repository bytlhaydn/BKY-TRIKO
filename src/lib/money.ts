/**
 * Para işlemleri.
 *
 * Kural: tüm ARİTMETİK kuruş cinsinden tamsayı ile yapılır. Float ile
 * çarpma/toplama yapılırsa 0.1 + 0.2 = 0.30000000000000004 gibi hatalar
 * sipariş toplamına yansır. Veritabanına Decimal(10,2) olarak yazılır,
 * ekrana formatPrice ile basılır.
 */

/** Prisma Decimal, string veya number -> number */
export function toNumber(value: unknown): number {
  if (value === null || value === undefined) return 0;
  if (typeof value === "number") return value;
  if (typeof value === "string") return Number(value);
  // Prisma Decimal nesnesi
  if (typeof value === "object" && "toString" in value) {
    return Number((value as { toString(): string }).toString());
  }
  return 0;
}

/** 129.99 TL -> 12999 kuruş */
export function toKurus(value: unknown): number {
  return Math.round(toNumber(value) * 100);
}

/** 12999 kuruş -> 129.99 TL */
export function fromKurus(kurus: number): number {
  return Math.round(kurus) / 100;
}

/** 1299.5 -> "1.299,50 ₺" */
export function formatPrice(value: unknown): string {
  return new Intl.NumberFormat("tr-TR", {
    style: "currency",
    currency: "TRY",
    minimumFractionDigits: 2,
  }).format(toNumber(value));
}

/**
 * iyzico tutarları "1299.50" biçiminde, nokta ayraçlı ve en fazla 2 ondalıklı
 * string bekler. Virgüllü TR formatı gönderilirse istek reddedilir.
 */
export function toIyzicoPrice(value: unknown): string {
  return fromKurus(toKurus(value)).toFixed(2);
}
