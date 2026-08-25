import type { Metadata } from "next";
import { headers } from "next/headers";
import { Plus_Jakarta_Sans, Inter, Playfair_Display } from "next/font/google";

import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { ToastViewport } from "@/components/toast-viewport";
import "./globals.css";

// Türkçe karakterler (ğ, ş, ı, İ) latin-ext alt kümesinde; eksik olursa
// harfler fallback fontla gelir ve tipografi bozulur.
//
// Başlık fontu: logodaki kalın geometrik harflerle uyumlu olsun diye seçildi.
const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin", "latin-ext"],
  weight: ["500", "600", "700"],
  display: "swap",
});

// Yalnızca hero başlığı için. İtalik kesimi belirgin ve zarif olduğundan
// tek cümlelik vurgu metninde kullanılıyor; arayüzün geri kalanı sans.
const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin", "latin-ext"],
  weight: ["500", "600"],
  style: ["italic", "normal"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin", "latin-ext"],
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "BKY Triko | Kadın Triko Kazak, Hırka ve Elbise",
    template: "%s | BKY Triko",
  },
  description:
    "BKY Triko - yumuşak dokulu kazak, hırka, yelek ve triko elbise modelleri. Kaliteli örgü, rahat kesim, hızlı kargo.",
  openGraph: {
    type: "website",
    locale: "tr_TR",
    siteName: "BKY Triko",
  },
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  // Yönetim paneli kendi arayüzünü kuruyor; mağaza header/footer'ı orada
  // görünmemeli. proxy.ts /yonetim isteklerine bu header'ı ekliyor - pathname
  // sunucu bileşenlerine başka türlü ulaşmıyor.
  const isAdminArea = (await headers()).get("x-admin-area") === "1";

  // data-scroll-behavior: yumuşak kaydırma bizim tercihimiz. Next.js rota
  // geçişlerinde bunun kapatılmasını öneriyor; bilerek açık bıraktığımızı
  // belirterek uyarıyı susturuyoruz.
  return (
    <html
      lang="tr"
      data-scroll-behavior="smooth"
      className={`${jakarta.variable} ${inter.variable} ${playfair.variable} h-full`}
    >
      <body className="flex min-h-full flex-col bg-cream text-ink">
        {!isAdminArea && <SiteHeader />}
        <main className="flex-1">{children}</main>
        {!isAdminArea && <SiteFooter />}
        <ToastViewport />
      </body>
    </html>
  );
}
