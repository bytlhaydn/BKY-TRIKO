import type { Metadata } from "next";

import { getCompanyInfo } from "@/lib/settings";
import { ContentPage, Section } from "@/components/content-page";

export const metadata: Metadata = {
  title: "Mesafeli Satış Sözleşmesi",
  robots: { index: false },
};

export default async function DistanceSalesPage() {
  const company = await getCompanyInfo();

  return (
    <ContentPage
      title="Mesafeli Satış Sözleşmesi"
      intro="6502 sayılı Tüketicinin Korunması Hakkında Kanun ve Mesafeli Sözleşmeler Yönetmeliği uyarınca düzenlenmiştir."
      needsReview
    >
      <Section heading="1. Taraflar">
        <p>
          <strong className="text-ink">SATICI</strong>
          <br />
          Ünvan: {company.legalName}
          <br />
          Adres: {company.address}
          <br />
          Telefon: {company.phone}
          <br />
          E-posta: {company.email}
          <br />
          MERSİS / Vergi No: {company.taxId}
        </p>
        <p>
          <strong className="text-ink">ALICI</strong>
          <br />
          Sipariş formunda belirtilen ad, adres ve iletişim bilgilerine sahip
          kişidir.
        </p>
      </Section>

      <Section heading="2. Sözleşmenin Konusu">
        <p>
          İşbu sözleşmenin konusu, ALICI&apos;nın SATICI&apos;ya ait internet
          sitesi üzerinden elektronik ortamda siparişini verdiği, sipariş
          özetinde nitelik ve satış fiyatı belirtilen ürünün satışı ve teslimi
          ile ilgili tarafların hak ve yükümlülüklerinin belirlenmesidir.
        </p>
      </Section>

      <Section heading="3. Sözleşme Konusu Ürün">
        <p>
          Ürünün cinsi, türü, miktarı, marka/modeli, rengi ve satış bedeli
          sipariş özetinde ve sipariş onay e-postasında belirtildiği gibidir.
          Listelenen fiyatlar KDV dahil satış fiyatlarıdır.
        </p>
      </Section>

      <Section heading="4. Teslimat">
        <p>
          Ürün, ALICI tarafından bildirilen teslimat adresine kargo şirketi
          aracılığıyla teslim edilir. Teslimat süresi, ödemenin onaylanmasından
          itibaren en geç [30] gündür. Kargo ücreti ve ücretsiz kargo koşulları
          sipariş sırasında gösterilir.
        </p>
      </Section>

      <Section heading="5. Cayma Hakkı">
        <p>
          ALICI, ürünü teslim aldığı tarihten itibaren <strong>14 (on dört)</strong>{" "}
          gün içinde herhangi bir gerekçe göstermeksizin ve cezai şart ödemeksizin
          sözleşmeden cayma hakkına sahiptir.
        </p>
        <p>
          Cayma hakkının kullanılması için bu süre içinde SATICI&apos;ya yazılı
          olarak veya kalıcı veri saklayıcısı ile bildirimde bulunulması
          gerekmektedir. Ürünün kutusu, ambalajı ve varsa standart aksesuarları
          ile birlikte, kullanılmamış ve yeniden satılabilir durumda iade
          edilmesi gerekir.
        </p>
        <p>
          Cayma hakkının kullanılması halinde ödeme, iade edilen ürünün
          SATICI&apos;ya ulaşmasından itibaren 14 gün içinde ALICI&apos;ya
          ödediği şekilde iade edilir.
        </p>
      </Section>

      <Section heading="6. Cayma Hakkının Kullanılamayacağı Haller">
        <p>
          Kişiye özel üretilen ürünler, iç giyim ürünleri ile hijyen açısından
          iadesi uygun olmayan ve ambalajı açılmış ürünlerde cayma hakkı
          kullanılamaz.
        </p>
      </Section>

      <Section heading="7. Ödeme">
        <p>
          Ödemeler, 3D Secure destekli iyzico altyapısı üzerinden kredi/banka
          kartı ile alınır. Kart bilgileri SATICI tarafından görülmez ve
          saklanmaz.
        </p>
      </Section>

      <Section heading="8. Uyuşmazlıkların Çözümü">
        <p>
          İşbu sözleşmeden doğabilecek uyuşmazlıklarda, Ticaret Bakanlığı&apos;nca
          ilan edilen parasal sınırlar dahilinde ALICI&apos;nın yerleşim yerindeki
          Tüketici Hakem Heyetleri ile Tüketici Mahkemeleri yetkilidir.
        </p>
      </Section>
    </ContentPage>
  );
}
