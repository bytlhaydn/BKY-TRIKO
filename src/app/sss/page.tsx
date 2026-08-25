import type { Metadata } from "next";

import { ContentPage } from "@/components/content-page";

export const metadata: Metadata = {
  title: "Sıkça Sorulan Sorular",
  description: "BKY Triko hakkında en çok merak edilenler.",
};

const FAQS = [
  {
    question: "Hangi bedeni almalıyım?",
    answer:
      "Ürün detay sayfasındaki model ölçüleri bölümünde, mankenin boyu ve giydiği beden belirtilir. Triko ürünlerimiz esnek yapıdadır; arada kaldığınızda salaş bir duruş için bir büyük bedeni tercih edebilirsiniz.",
  },
  {
    question: "Trikolarınızı nasıl yıkamalıyım?",
    answer:
      "Her ürünün yıkama talimatı detay sayfasında yazılıdır. Genel olarak 30°C hassas yıkama, sıkmadan ve düz zeminde kurutma öneririz. Kurutma makinesi kullanmayın.",
  },
  {
    question: "Siparişim ne zaman kargoya verilir?",
    answer:
      "Ödemesi onaylanan siparişler 1-3 iş günü içinde kargoya verilir. Kargo takip numaranız e-posta ile iletilir.",
  },
  {
    question: "Kargo ücreti ne kadar?",
    answer:
      "Kargo ücreti ve ücretsiz kargo limiti sepet sayfanızda gösterilir. Belirli tutarın üzerindeki siparişlerde kargo ücretsizdir.",
  },
  {
    question: "Üye olmadan alışveriş yapabilir miyim?",
    answer:
      "Evet. Ödeme sayfasında üye olmadan sipariş verebilirsiniz. Siparişinizi daha sonra sipariş takip sayfasından sipariş numaranız ve e-posta adresinizle sorgulayabilirsiniz.",
  },
  {
    question: "Ödeme bilgilerim güvende mi?",
    answer:
      "Kart bilgileriniz bizim sunucularımıza hiçbir zaman ulaşmaz. Ödeme, 3D Secure korumalı iyzico sayfasında tamamlanır.",
  },
  {
    question: "Taksit yapabilir miyim?",
    answer:
      "Evet. Kartınızın bankasına ve tutara bağlı olarak taksit seçenekleri ödeme adımında gösterilir.",
  },
  {
    question: "Ürünü iade edebilir miyim?",
    answer:
      "Teslim tarihinden itibaren 14 gün içinde, kullanılmamış ve etiketi sökülmemiş ürünleri iade edebilirsiniz. Detaylar için İade ve Değişim sayfamıza bakabilirsiniz.",
  },
];

export default function FaqPage() {
  return (
    <ContentPage
      title="Sıkça Sorulan Sorular"
      intro="Aradığınız yanıtı bulamazsanız bize yazabilirsiniz."
    >
      <div className="divide-y divide-border border-y border-border">
        {FAQS.map((faq) => (
          <details key={faq.question} className="group py-4">
            <summary className="cursor-pointer list-none text-sm font-medium text-ink marker:content-none">
              <span className="flex items-center justify-between gap-3">
                {faq.question}
                <span className="text-ink-muted transition-transform group-open:rotate-45">
                  +
                </span>
              </span>
            </summary>
            <p className="mt-3 text-sm leading-relaxed text-ink-soft">
              {faq.answer}
            </p>
          </details>
        ))}
      </div>
    </ContentPage>
  );
}
