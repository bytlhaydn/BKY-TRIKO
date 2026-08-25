import type { Metadata } from "next";

import { getShippingSettings } from "@/lib/settings";
import { formatPrice } from "@/lib/money";
import { ContentPage, Section } from "@/components/content-page";

export const metadata: Metadata = {
  title: "Kargo ve Teslimat",
  description:
    "BKY Triko kargo ücretleri, ücretsiz kargo limiti ve teslimat süreleri.",
};

export default async function ShippingPage() {
  const { freeShippingThreshold, shippingCost } = await getShippingSettings();

  return (
    <ContentPage
      title="Kargo ve Teslimat"
      intro="Siparişinizin size ulaşana kadar izlediği yol."
    >
      <Section heading="Kargo Ücreti">
        <p>
          Kargo ücreti <strong className="text-ink">{formatPrice(shippingCost)}</strong>
          &apos;dir.{" "}
          <strong className="text-ink">
            {formatPrice(freeShippingThreshold)}
          </strong>{" "}
          ve üzeri siparişlerde kargo ücretsizdir.
        </p>
      </Section>

      <Section heading="Hazırlık Süresi">
        <p>
          Ödemesi onaylanan siparişler 1-3 iş günü içinde hazırlanıp kargoya
          verilir. Hafta sonu ve resmî tatillerde kargo çıkışı yapılmaz.
        </p>
      </Section>

      <Section heading="Teslimat Süresi">
        <p>
          Kargoya verildikten sonra teslimat, bulunduğunuz bölgeye göre genellikle
          1-4 iş günü sürer. Kargo takip numaranız kargoya verildiğinde e-posta
          ile iletilir; ayrıca{" "}
          <a
            href="/siparis-takip"
            className="text-brand-dark underline underline-offset-4"
          >
            sipariş takip sayfasından
          </a>{" "}
          sorgulayabilirsiniz.
        </p>
      </Section>

      <Section heading="Teslimat Sırasında">
        <p>
          Paketi teslim almadan önce dış ambalajını kontrol edin. Pakette ezilme,
          yırtılma veya açılma varsa teslim almadan kargo görevlisine tutanak
          tutturun ve bizimle iletişime geçin.
        </p>
      </Section>
    </ContentPage>
  );
}
