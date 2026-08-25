import "server-only";

import { z } from "zod";

/**
 * Uygulamanın çalışması için zorunlu ortam değişkenleri.
 *
 * SMTP/iyzico gibi değişkenler burada YOK: onlar olmadan da site ayakta
 * kalır, ilgili özellik (e-posta gönderimi, ödeme) düzgün mesajla devre dışı
 * kalır (bkz. mail.ts / payment). Burada sadece eksikliği ilk istekte
 * anlaşılmaz bir hataya yol açacak değişkenler var.
 *
 * prisma.ts ve auth.ts'in en başında import edilir, böylece eksik bir
 * değişken sayfa render'ının ortasında değil, en baştan net bir mesajla
 * patlar.
 */
const envSchema = z.object({
  DATABASE_URL: z.string().min(1, "DATABASE_URL tanımlı değil"),
  AUTH_SECRET: z.string().min(1, "AUTH_SECRET tanımlı değil"),
  NEXT_PUBLIC_SITE_URL: z.string().min(1, "NEXT_PUBLIC_SITE_URL tanımlı değil"),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  const missing = parsed.error.issues.map((issue) => issue.path.join(".")).join(", ");
  throw new Error(
    `Eksik ortam değişkeni: ${missing}. .env dosyasını kontrol edin (bkz. README "Ortam değişkenleri").`,
  );
}

export const env = parsed.data;
