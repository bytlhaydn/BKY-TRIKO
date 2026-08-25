import type { Metadata } from "next";
import Link from "next/link";

import { OrderTrackingForm } from "@/components/order-tracking-form";

export const metadata: Metadata = {
  title: "Sipariş Takibi",
  description:
    "Sipariş numaranız ve e-posta adresinizle siparişinizin durumunu sorgulayın.",
};

export default function OrderTrackingPage() {
  return (
    <div className="container-page flex justify-center py-16">
      <div className="w-full max-w-sm">
        <h1 className="font-display text-3xl text-ink">Sipariş Takibi</h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-soft">
          Sipariş onay e-postanızdaki sipariş numarasını ve sipariş sırasında
          kullandığınız e-posta adresini girin.
        </p>

        <div className="mt-8">
          <OrderTrackingForm />
        </div>

        <p className="mt-6 text-center text-sm text-ink-soft">
          Üye misiniz?{" "}
          <Link
            href="/hesabim/siparisler"
            className="text-ink underline underline-offset-4"
          >
            Siparişlerim
          </Link>{" "}
          sayfasından tümünü görebilirsiniz.
        </p>
      </div>
    </div>
  );
}
