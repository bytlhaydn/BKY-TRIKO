import type { Metadata } from "next";

import { getCompanyInfo } from "@/lib/settings";
import { ContentPage, Section } from "@/components/content-page";

export const metadata: Metadata = {
  title: "Ön Bilgilendirme Formu",
  robots: { index: false },
};

export default async function PreInformationPage() {
  const company = await getCompanyInfo();

  return (
    <ContentPage
      title="Ön Bilgilendirme Formu"
      intro="Mesafeli Sözleşmeler Yönetmeliği uyarınca, sipariş öncesi bilgilendirme."
      needsReview
    >
      <Section heading="Satıcı Bilgileri">
        <p>
          Ünvan: {company.legalName}
          <br />
          Adres: {company.address}
          <br />
          Telefon: {company.phone} · E-posta: {company.email}
        </p>
      </Section>

      <Section heading="Ürün ve Ödeme">
        <p>
          Sipariş ettiğiniz ürünün adı, adedi, rengi, bedeni ve KDV dahil satış
          fiyatı ödeme sayfasındaki sipariş özetinde yer alır. Kargo ücreti, varsa
          indirim tutarı ve ödenecek toplam tutar da aynı ekranda gösterilir.
        </p>
        <p>
          Ödeme, 3D Secure destekli iyzico altyapısı üzerinden kredi kartı veya
          banka kartı ile tek çekim ya da taksitli olarak yapılabilir.
        </p>
      </Section>

      <Section heading="Teslimat">
        <p>
          Siparişler, ödeme onaylandıktan sonra [1-3] iş günü içinde kargoya
          verilir. Teslimat süresi kargo firmasına ve teslimat adresine göre
          değişmekle birlikte yasal azami süre 30 gündür.
        </p>
        <p>
          Kargo teslimi sırasında paketin hasarlı olduğunu fark ederseniz, teslim
          almadan önce kargo görevlisine tutanak tutturmanızı rica ederiz.
        </p>
      </Section>

      <Section heading="Cayma Hakkı">
        <p>
          Ürünü teslim aldığınız tarihten itibaren 14 gün içinde gerekçe
          göstermeksizin cayma hakkınızı kullanabilirsiniz. Ürünün kullanılmamış,
          etiketleri sökülmemiş ve yeniden satılabilir durumda olması gerekir.
        </p>
        <p>
          Cayma bildirimini {company.email} adresine iletebilirsiniz. İade onaylandıktan
          sonra ödemeniz 14 gün içinde kartınıza iade edilir.
        </p>
      </Section>

      <Section heading="İade Kargo Bedeli">
        <p>
          Cayma hakkı kapsamındaki iadelerde, anlaşmalı kargo firmamız
          [Kargo firması] ile ve [İade kodu] iade kodu kullanılarak gönderim
          yapıldığında kargo bedeli SATICI tarafından karşılanır. Farklı bir
          kargo firması tercih edilmesi halinde gönderim bedeli ALICI&apos;ya
          aittir.
        </p>
      </Section>

      <Section heading="Şikâyet ve İtiraz">
        <p>
          Talep ve şikâyetlerinizi {company.email} adresine iletebilir; çözüme
          ulaşılamaması halinde Tüketici Hakem Heyeti ve Tüketici Mahkemelerine
          başvurabilirsiniz.
        </p>
      </Section>
    </ContentPage>
  );
}
