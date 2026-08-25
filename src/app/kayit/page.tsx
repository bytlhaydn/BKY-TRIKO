import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { getCurrentUser } from "@/lib/dal";
import { RegisterForm } from "@/components/auth-forms";

export const metadata: Metadata = {
  title: "Üye Ol",
  robots: { index: false },
};

export default async function RegisterPage({ searchParams }: PageProps<"/kayit">) {
  const user = await getCurrentUser();
  if (user) redirect("/hesabim");

  const params = await searchParams;
  const raw = Array.isArray(params.devam) ? params.devam[0] : params.devam;
  const devam = raw?.startsWith("/") && !raw.startsWith("//") ? raw : "/hesabim";

  return (
    <div className="container-page flex justify-center py-16">
      <div className="w-full max-w-sm">
        <h1 className="font-display text-3xl text-ink">Üye Ol</h1>
        <p className="mt-2 text-sm text-ink-soft">
          Hızlı ödeme ve sipariş takibi için hesap oluşturun.
        </p>

        <div className="mt-8">
          <RegisterForm devam={devam} />
        </div>
      </div>
    </div>
  );
}
