"use client";

import { useEffect } from "react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="container-page flex flex-col items-center py-24 text-center">
      <h1 className="font-display text-2xl text-ink">Bir şeyler ters gitti</h1>
      <p className="mt-2 max-w-sm text-sm leading-relaxed text-ink-soft">
        Sayfa yüklenirken beklenmedik bir hata oluştu. Sorun devam ederse
        bizimle iletişime geçin.
      </p>
      <div className="mt-7 flex gap-3">
        <button
          type="button"
          onClick={reset}
          className="bg-brand-dark px-6 py-3 text-sm tracking-wide text-white transition-colors hover:bg-brand-deep"
        >
          Tekrar Dene
        </button>
        <a
          href="/"
          className="border border-border-strong px-6 py-3 text-sm tracking-wide text-ink transition-colors hover:bg-shell"
        >
          Ana Sayfaya Dön
        </a>
      </div>
    </div>
  );
}
