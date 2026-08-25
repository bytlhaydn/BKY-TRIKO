import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Sayfa Bulunamadı",
  robots: { index: false },
};

export default function NotFound() {
  return (
    <div className="container-page flex flex-col items-center py-24 text-center">
      <p className="font-display text-6xl text-brand-dark">404</p>
      <h1 className="mt-4 font-display text-2xl text-ink">Sayfa bulunamadı</h1>
      <p className="mt-2 max-w-sm text-sm leading-relaxed text-ink-soft">
        Aradığınız sayfa kaldırılmış veya hiç var olmamış olabilir.
      </p>
      <div className="mt-7 flex gap-3">
        <Link
          href="/"
          className="bg-brand-dark px-6 py-3 text-sm tracking-wide text-white transition-colors hover:bg-brand-deep"
        >
          Ana Sayfaya Dön
        </Link>
        <Link
          href="/urunler"
          className="border border-border-strong px-6 py-3 text-sm tracking-wide text-ink transition-colors hover:bg-shell"
        >
          Ürünlere Göz At
        </Link>
      </div>
    </div>
  );
}
