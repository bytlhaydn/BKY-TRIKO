import type { Metadata } from "next";
import Link from "next/link";

import { ResetPasswordForm } from "@/components/password-reset-forms";

export const metadata: Metadata = {
  title: "Yeni Şifre Belirle",
  robots: { index: false },
};

export default async function ResetPasswordPage({
  searchParams,
}: PageProps<"/sifre-sifirla">) {
  const params = await searchParams;
  const token = Array.isArray(params.token) ? params.token[0] : params.token;

  if (!token) {
    return (
      <div className="container-page flex justify-center py-16">
        <div className="w-full max-w-sm text-center">
          <h1 className="font-display text-2xl text-ink">Geçersiz bağlantı</h1>
          <p className="mt-3 text-sm leading-relaxed text-ink-soft">
            Şifre sıfırlama bağlantısı eksik veya bozuk görünüyor.
          </p>
          <Link
            href="/sifremi-unuttum"
            className="mt-6 inline-block bg-brand-dark px-7 py-3.5 text-sm tracking-wide text-white hover:bg-brand-deep"
          >
            Yeni Bağlantı İste
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container-page flex justify-center py-16">
      <div className="w-full max-w-sm">
        <h1 className="font-display text-3xl text-ink">Yeni Şifre Belirle</h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-soft">
          Hesabınız için yeni bir şifre oluşturun.
        </p>

        <div className="mt-8">
          <ResetPasswordForm token={token} />
        </div>
      </div>
    </div>
  );
}
