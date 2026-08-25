import type { Metadata } from "next";
import Link from "next/link";
import { XCircle } from "lucide-react";

export const metadata: Metadata = {
  title: "Ödeme Sonucu",
  robots: { index: false },
};

const MESSAGES: Record<string, { title: string; description: string }> = {
  basarisiz: {
    title: "Ödeme tamamlanamadı",
    description:
      "Kartınızdan çekim yapılmadı. Siparişiniz iptal edildi ve ürünler stoğa geri eklendi.",
  },
  bulunamadi: {
    title: "Sipariş bulunamadı",
    description:
      "Ödeme kaydına ulaşılamadı. Tutar kartınızdan çekildiyse lütfen bizimle iletişime geçin.",
  },
  hata: {
    title: "Beklenmeyen bir hata oluştu",
    description:
      "Ödeme sonucu okunamadı. Sorun devam ederse bizimle iletişime geçin.",
  },
};

export default async function PaymentResultPage({
  searchParams,
}: PageProps<"/odeme/sonuc">) {
  const params = await searchParams;

  const statusKey = Array.isArray(params.durum) ? params.durum[0] : params.durum;
  const detail = Array.isArray(params.mesaj) ? params.mesaj[0] : params.mesaj;

  const content = MESSAGES[statusKey ?? "hata"] ?? MESSAGES.hata;

  return (
    <div className="container-page flex flex-col items-center py-24 text-center">
      <XCircle className="size-12 text-danger" strokeWidth={1.25} />
      <h1 className="mt-5 font-display text-2xl text-ink">{content.title}</h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-ink-soft">
        {content.description}
      </p>

      {detail && (
        <p className="mt-4 max-w-md border border-border bg-shell px-4 py-3 text-xs text-ink-soft">
          {detail}
        </p>
      )}

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          href="/sepet"
          className="bg-brand-dark px-7 py-3.5 text-sm tracking-wide text-white transition-colors hover:bg-brand-deep"
        >
          Sepete Dön
        </Link>
        <Link
          href="/iletisim"
          className="border border-ink px-7 py-3.5 text-sm tracking-wide text-ink transition-colors hover:bg-ink hover:text-cream"
        >
          İletişime Geç
        </Link>
      </div>
    </div>
  );
}
