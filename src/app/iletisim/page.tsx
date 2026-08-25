import type { Metadata } from "next";
import { Mail, MapPin, Phone } from "lucide-react";

import { getSettings } from "@/lib/settings";
import { ContentPage, Section } from "@/components/content-page";

export const metadata: Metadata = {
  title: "İletişim",
  description: "BKY Triko iletişim bilgileri.",
};

export default async function ContactPage() {
  const settings = await getSettings();
  const phone = settings.get("store_phone") ?? "[Telefon]";
  const email = settings.get("store_email") ?? "[E-posta]";

  return (
    <ContentPage
      title="İletişim"
      intro="Sorularınız için bize ulaşabilirsiniz. Hafta içi 09:00-18:00 arası yanıtlıyoruz."
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex gap-3 border border-border bg-shell p-5">
          <Phone className="mt-0.5 size-5 shrink-0 text-brand-dark" strokeWidth={1.5} />
          <div>
            <h2 className="text-sm font-medium text-ink">Telefon</h2>
            <a
              href={`tel:${phone.replace(/\s/g, "")}`}
              className="mt-1 block text-sm text-ink-soft hover:text-ink"
            >
              {phone}
            </a>
          </div>
        </div>

        <div className="flex gap-3 border border-border bg-shell p-5">
          <Mail className="mt-0.5 size-5 shrink-0 text-brand-dark" strokeWidth={1.5} />
          <div>
            <h2 className="text-sm font-medium text-ink">E-posta</h2>
            <a
              href={`mailto:${email}`}
              className="mt-1 block text-sm text-ink-soft hover:text-ink"
            >
              {email}
            </a>
          </div>
        </div>

        <div className="flex gap-3 border border-border bg-shell p-5 sm:col-span-2">
          <MapPin className="mt-0.5 size-5 shrink-0 text-brand-dark" strokeWidth={1.5} />
          <div>
            <h2 className="text-sm font-medium text-ink">Adres</h2>
            <p className="mt-1 text-sm leading-relaxed text-ink-soft">
              [Açık adres]
            </p>
          </div>
        </div>
      </div>

      <Section heading="Sipariş ile ilgili sorular">
        <p>
          Mevcut bir siparişiniz hakkında yazacaksanız, size daha hızlı
          dönebilmemiz için sipariş numaranızı da eklemeyi unutmayın. Sipariş
          durumunu{" "}
          <a
            href="/siparis-takip"
            className="text-brand-dark underline underline-offset-4"
          >
            sipariş takip sayfasından
          </a>{" "}
          da sorgulayabilirsiniz.
        </p>
      </Section>
    </ContentPage>
  );
}
