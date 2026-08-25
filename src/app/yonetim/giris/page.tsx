import type { Metadata } from "next";
import Image from "next/image";
import { redirect } from "next/navigation";

import { getCurrentUser } from "@/lib/dal";
import { LoginForm } from "@/components/auth-forms";

export const metadata: Metadata = {
  title: "Yönetim Girişi",
  robots: { index: false },
};

/**
 * Yönetim panelinin kendi giriş sayfası — müşteri girişinden (/giris) ayrı.
 * (panel) layout'unun dışında durur, yoksa requireAdmin() burayı da kapatıp
 * sonsuz yönlendirme döngüsü yaratırdı.
 */
export default async function AdminLoginPage({
  searchParams,
}: PageProps<"/yonetim/giris">) {
  const user = await getCurrentUser();
  if (user?.role === "ADMIN") redirect("/yonetim");

  const params = await searchParams;
  const raw = Array.isArray(params.devam) ? params.devam[0] : params.devam;
  const devam = raw?.startsWith("/") && !raw.startsWith("//") ? raw : "/yonetim";

  return (
    <div className="flex min-h-screen items-center justify-center bg-shell px-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex flex-col items-center text-center">
          <Image
            src="/images/logo.jpeg"
            alt=""
            width={48}
            height={48}
            className="size-12 rounded-full"
          />
          <h1 className="mt-4 font-display text-2xl text-ink">Yönetim Girişi</h1>
          <p className="mt-1 text-sm text-ink-soft">
            Bu alan yalnızca BKY Triko yöneticileri içindir.
          </p>
        </div>

        <div className="border border-border bg-cream p-6">
          <LoginForm devam={devam} hideRegisterLink />
        </div>
      </div>
    </div>
  );
}
