/**
 * Ödeme sağlayıcısından bağımsız arayüz.
 *
 * Uygulamanın geri kalanı iyzico'yu doğrudan tanımaz; sadece bu tipleri bilir.
 * Sağlayıcı değişirse (PayTR, Param vb.) yalnızca yeni bir adaptör yazılır.
 */

export type PaymentBuyer = {
  id: string;
  name: string;
  surname: string;
  email: string;
  phone: string;
  /** TCKN. Yoksa iyzico'nun kabul ettiği varsayılan gönderilir. */
  identityNumber?: string | null;
  registrationAddress: string;
  city: string;
  ip: string;
  zipCode?: string | null;
};

export type PaymentAddress = {
  contactName: string;
  city: string;
  address: string;
  zipCode?: string | null;
};

export type PaymentBasketItem = {
  id: string;
  name: string;
  category: string;
  /** Satır toplamı (birim fiyat × adet) */
  price: number;
};

export type CheckoutInitRequest = {
  conversationId: string;
  basketId: string;
  /** Sepet kalemlerinin toplamı */
  price: number;
  /** Müşteriden tahsil edilecek tutar (indirim düşülmüş, kargo eklenmiş) */
  paidPrice: number;
  callbackUrl: string;
  buyer: PaymentBuyer;
  shippingAddress: PaymentAddress;
  billingAddress: PaymentAddress;
  items: PaymentBasketItem[];
};

export type CheckoutInitResult =
  | {
      ok: true;
      /** Sonuç sorgulamada kullanılacak token */
      token: string;
      /** Kullanıcının yönlendirileceği iyzico ödeme sayfası */
      paymentPageUrl: string | null;
      /** Sayfaya gömülecek form içeriği (paymentPageUrl yoksa kullanılır) */
      formContent: string | null;
      raw: unknown;
    }
  | { ok: false; errorCode?: string; errorMessage: string; raw: unknown };

export type CheckoutVerifyResult =
  | {
      ok: true;
      paymentId: string;
      paidPrice: number;
      installment: number;
      cardFamily: string | null;
      cardLastFour: string | null;
      basketId: string | null;
      raw: unknown;
    }
  | {
      ok: false;
      errorCode?: string;
      errorMessage: string;
      /** İmza doğrulaması başarısızsa true - sahte callback şüphesi */
      signatureInvalid?: boolean;
      raw: unknown;
    };

export type RefundResult =
  | { ok: true; refundedPrice: number; raw: unknown }
  | { ok: false; errorMessage: string; raw: unknown };

export interface PaymentProvider {
  readonly name: string;

  /** Ödeme oturumu başlatır, kullanıcıyı yönlendireceğimiz adresi döner. */
  initializeCheckout(request: CheckoutInitRequest): Promise<CheckoutInitResult>;

  /**
   * Callback sonrası ödemenin gerçekten başarılı olduğunu sağlayıcıya sorar.
   * Callback'ten gelen veriye asla doğrudan güvenilmez.
   */
  verifyCheckout(
    token: string,
    conversationId: string,
  ): Promise<CheckoutVerifyResult>;

  /** Tam veya kısmi iade. */
  refund(
    paymentTransactionId: string,
    amount: number,
    conversationId: string,
  ): Promise<RefundResult>;
}
