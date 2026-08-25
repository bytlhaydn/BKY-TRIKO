import "server-only";

import { IyzicoProvider } from "@/lib/payment/iyzico";
import type { PaymentProvider } from "@/lib/payment/types";

export * from "@/lib/payment/types";

let provider: PaymentProvider | null = null;

/** Aktif ödeme sağlayıcısı. Değiştirmek için yalnızca burası düzenlenir. */
export function getPaymentProvider(): PaymentProvider {
  provider ??= new IyzicoProvider();
  return provider;
}

/** Anahtarlar girilmemişse checkout'u başlatmadan uyarmak için. */
export function isPaymentConfigured() {
  return Boolean(
    process.env.IYZICO_API_KEY &&
      process.env.IYZICO_SECRET_KEY &&
      process.env.IYZICO_BASE_URL,
  );
}
