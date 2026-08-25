import { AlertTriangle } from "lucide-react";

/**
 * Bilgi ve sözleşme sayfaları için ortak düzen.
 *
 * needsReview: metin şablon halinde. Mağaza bilgileri doldurulup hukuki
 * kontrolden geçmeden yayına alınmamalı; ziyaretçiye değil yöneticiye
 * hatırlatma olarak sayfanın başında gösterilir.
 */
export function ContentPage({
  title,
  intro,
  needsReview = false,
  children,
}: {
  title: string;
  intro?: string;
  needsReview?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="container-page py-12">
      <div className="mx-auto max-w-3xl">
        <h1 className="font-display text-3xl text-ink">{title}</h1>
        {intro && (
          <p className="mt-3 text-sm leading-relaxed text-ink-soft">{intro}</p>
        )}

        {needsReview && (
          <div className="mt-6 flex gap-3 border border-warning/40 bg-warning/5 px-4 py-3">
            <AlertTriangle
              className="mt-0.5 size-4 shrink-0 text-warning"
              strokeWidth={1.5}
            />
            <p className="text-xs leading-relaxed text-ink-soft">
              <strong className="text-warning">Şablon metin.</strong> Köşeli
              parantezli alanlar firma bilgilerinizle doldurulmalı ve metin
              yayına alınmadan önce bir hukuk danışmanına kontrol ettirilmelidir.
            </p>
          </div>
        )}

        <div className="prose-content mt-8 space-y-6 text-sm leading-relaxed text-ink-soft">
          {children}
        </div>
      </div>
    </div>
  );
}

export function Section({
  heading,
  children,
}: {
  heading: string;
  children: React.ReactNode;
}) {
  return (
    <section>
      <h2 className="font-display text-lg text-ink">{heading}</h2>
      <div className="mt-2 space-y-3">{children}</div>
    </section>
  );
}
