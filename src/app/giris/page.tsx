import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { getCurrentUser } from "@/lib/dal";
import { LoginForm } from "@/components/auth-forms";

export const metadata: Metadata = {
  title: "Giriş Yap",
  robots: { index: false },
};

export default async function LoginPage({ searchParams }: PageProps<"/giris">) {
  const user = await getCurrentUser();
  if (user) redirect("/hesabim");

  const params = await searchParams;
  const raw = Array.isArray(params.devam) ? params.devam[0] : params.devam;
  const devam = raw?.startsWith("/") && !raw.startsWith("//") ? raw : "/hesabim";
  const passwordWasReset = params.sifirlandi === "1";

  return (
    <div className="container-page flex justify-center py-16">
      <div className="w-full max-w-sm">
        <h1 className="font-display text-3xl text-ink">Giriş Yap</h1>
        <p className="mt-2 text-sm text-ink-soft">
          Siparişlerinizi takip etmek için hesabınıza giriş yapın.
        </p>

        {passwordWasReset && (
          <p
            role="status"
            className="mt-6 border border-success/40 bg-success/5 px-4 py-3 text-sm text-success"
          >
            Şifreniz güncellendi. Yeni şifrenizle giriş yapabilirsiniz.
          </p>
        )}

        <div className="mt-8">
          <LoginForm devam={devam} />
        </div>
      </div>
    </div>
  );
}
