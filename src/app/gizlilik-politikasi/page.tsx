import type { Metadata } from "next";

import { getCompanyInfo } from "@/lib/settings";
import { ContentPage, Section } from "@/components/content-page";

export const metadata: Metadata = {
  title: "Gizlilik Politikası ve KVKK Aydınlatma Metni",
};

export default async function PrivacyPage() {
  const company = await getCompanyInfo();

  return (
    <ContentPage
      title="Gizlilik Politikası ve KVKK Aydınlatma Metni"
      intro="6698 sayılı Kişisel Verilerin Korunması Kanunu kapsamında hazırlanmıştır."
      needsReview
    >
      <Section heading="Veri Sorumlusu">
        <p>
          {company.legalName} (&quot;BKY Triko&quot;) olarak kişisel verilerinizi
          veri sorumlusu sıfatıyla işliyoruz.
          <br />
          Adres: {company.address} · E-posta: {company.email}
        </p>
      </Section>

      <Section heading="İşlenen Kişisel Veriler">
        <p>
          Ad soyad, e-posta adresi, telefon numarası, teslimat ve fatura adresi,
          sipariş geçmişi, fatura bilgileri (TC kimlik no veya vergi no) ile site
          kullanımına ilişkin teknik veriler (IP adresi, çerez kayıtları).
        </p>
        <p>
          <strong className="text-ink">Kart bilgileri tarafımızca işlenmez.</strong>{" "}
          Ödeme işlemleri iyzico Ödeme Hizmetleri A.Ş. altyapısı üzerinden
          gerçekleştirilir ve kart verileri sistemlerimize hiçbir aşamada
          ulaşmaz.
        </p>
      </Section>

      <Section heading="İşleme Amaçları">
        <p>
          Siparişinizin oluşturulması, ödemenin alınması, ürünün kargolanması,
          faturanın düzenlenmesi, iade ve destek süreçlerinin yürütülmesi,
          yasal yükümlülüklerin yerine getirilmesi ve açık rızanız halinde
          pazarlama iletişimi.
        </p>
      </Section>

      <Section heading="Aktarım">
        <p>
          Kişisel verileriniz; ödeme kuruluşu (iyzico), kargo firmaları,
          e-fatura hizmet sağlayıcısı ve yasal olarak yetkili kamu kurumları ile
          sınırlı olmak üzere, amaçla bağlantılı şekilde paylaşılabilir.
        </p>
      </Section>

      <Section heading="Saklama Süresi">
        <p>
          Veriler, ilgili mevzuatta öngörülen zamanaşımı ve saklama süreleri
          boyunca (ticari defter ve belgeler için 10 yıl) saklanır; sürenin
          dolmasıyla silinir, yok edilir veya anonim hale getirilir.
        </p>
      </Section>

      <Section heading="Haklarınız">
        <p>
          KVKK m.11 uyarınca; verilerinizin işlenip işlenmediğini öğrenme,
          düzeltilmesini veya silinmesini isteme, işlenmesine itiraz etme ve
          zararınızın giderilmesini talep etme haklarına sahipsiniz. Taleplerinizi{" "}
          {company.email} adresine iletebilirsiniz.
        </p>
      </Section>

      <Section heading="Çerezler">
        <p>
          Sitede oturumunuzu sürdürmek ve sepetinizi hatırlamak için zorunlu
          çerezler kullanılır. Bu çerezler olmadan alışveriş işlevi çalışmaz.
        </p>
      </Section>
    </ContentPage>
  );
}
