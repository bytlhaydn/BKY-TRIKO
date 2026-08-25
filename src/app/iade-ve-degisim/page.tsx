import type { Metadata } from "next";

import { getCompanyInfo } from "@/lib/settings";
import { ContentPage, Section } from "@/components/content-page";

export const metadata: Metadata = {
  title: "İade ve Değişim",
  description:
    "BKY Triko iade ve değişim koşulları, 14 gün içinde koşulsuz iade hakkı.",
};

export default async function ReturnsPage() {
  const company = await getCompanyInfo();

  return (
    <ContentPage
      title="İade ve Değişim"
      intro="Beğenmediğiniz ürünü 14 gün içinde iade edebilirsiniz."
      needsReview
    >
      <Section heading="İade Süresi">
        <p>
          Ürünü teslim aldığınız tarihten itibaren{" "}
          <strong className="text-ink">14 gün</strong> içinde, gerekçe
          göstermeden iade edebilirsiniz.
        </p>
      </Section>

      <Section heading="İade Koşulları">
        <ul className="list-disc space-y-1.5 pl-5">
          <li>Ürün kullanılmamış ve yıkanmamış olmalıdır.</li>
          <li>Etiketleri sökülmemiş olmalıdır.</li>
          <li>Orijinal ambalajıyla birlikte gönderilmelidir.</li>
          <li>Fatura veya sipariş numarası paketin içinde yer almalıdır.</li>
        </ul>
      </Section>

      <Section heading="Nasıl İade Ederim?">
        <ol className="list-decimal space-y-1.5 pl-5">
          <li>
            {company.email} adresine sipariş numaranız ve iade etmek istediğiniz ürünü
            belirterek yazın.
          </li>
          <li>Size iade kodu ve yönlendirme iletilecektir.</li>
          <li>
            Ürünü anlaşmalı kargo firmamıza iade kodumuzla teslim edin.
          </li>
          <li>
            Ürün tarafımıza ulaşıp kontrol edildikten sonra ödemeniz 14 gün
            içinde kartınıza iade edilir.
          </li>
        </ol>
      </Section>

      <Section heading="Değişim">
        <p>
          Beden veya renk değişimi için önce iade işlemini başlatın, ardından
          istediğiniz ürün için yeni bir sipariş oluşturun. Bu yöntem, stok
          değişkenliği nedeniyle en hızlı çözümdür.
        </p>
      </Section>

      <Section heading="İade Kabul Edilmeyen Durumlar">
        <p>
          Kullanılmış, yıkanmış, etiketi sökülmüş, kokusu veya lekesi bulunan
          ürünler ile hijyen gereği iadesi mümkün olmayan ürünler kabul edilmez.
        </p>
      </Section>
    </ContentPage>
  );
}
