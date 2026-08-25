import type { Metadata } from "next";

import { ForgotPasswordForm } from "@/components/password-reset-forms";

export const metadata: Metadata = {
  title: "Şifremi Unuttum",
  robots: { index: false },
};

export default function ForgotPasswordPage() {
  return (
    <div className="container-page flex justify-center py-16">
      <div className="w-full max-w-sm">
        <h1 className="font-display text-3xl text-ink">Şifremi Unuttum</h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-soft">
          Hesabınızın e-posta adresini girin, size şifre belirleme bağlantısı
          gönderelim.
        </p>

        <div className="mt-8">
          <ForgotPasswordForm />
        </div>
      </div>
    </div>
  );
}
