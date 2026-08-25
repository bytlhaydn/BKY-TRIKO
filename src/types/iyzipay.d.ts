/**
 * iyzipay paketi tip tanımı ile gelmiyor. Yalnızca kullandığımız uçları
 * tanımlıyoruz; SDK'nın tamamını kapsamaya çalışmıyoruz.
 */
declare module "iyzipay" {
  type IyzipayCallback<T> = (error: Error | null, result: T) => void;

  interface IyzipayConfig {
    apiKey: string;
    secretKey: string;
    uri: string;
  }

  interface IyzipayBuyer {
    id: string;
    name: string;
    surname: string;
    gsmNumber?: string;
    email: string;
    identityNumber: string;
    lastLoginDate?: string;
    registrationDate?: string;
    registrationAddress: string;
    ip: string;
    city: string;
    country: string;
    zipCode?: string;
  }

  interface IyzipayAddress {
    contactName: string;
    city: string;
    country: string;
    address: string;
    zipCode?: string;
  }

  interface IyzipayBasketItem {
    id: string;
    name: string;
    category1: string;
    category2?: string;
    itemType: string;
    price: string;
  }

  interface CheckoutFormInitializeRequest {
    locale?: string;
    conversationId: string;
    price: string;
    paidPrice: string;
    currency: string;
    basketId: string;
    paymentGroup: string;
    callbackUrl: string;
    enabledInstallments?: number[];
    buyer: IyzipayBuyer;
    shippingAddress: IyzipayAddress;
    billingAddress: IyzipayAddress;
    basketItems: IyzipayBasketItem[];
  }

  interface IyzipayBaseResult {
    status: "success" | "failure";
    errorCode?: string;
    errorMessage?: string;
    locale?: string;
    systemTime?: number;
    conversationId?: string;
    signature?: string;
  }

  interface CheckoutFormInitializeResult extends IyzipayBaseResult {
    token?: string;
    checkoutFormContent?: string;
    paymentPageUrl?: string;
    tokenExpireTime?: number;
  }

  interface CheckoutFormRetrieveResult extends IyzipayBaseResult {
    token?: string;
    paymentStatus?: string;
    paymentId?: string;
    basketId?: string;
    currency?: string;
    price?: string;
    paidPrice?: string;
    installment?: number;
    cardType?: string;
    cardAssociation?: string;
    cardFamily?: string;
    lastFourDigits?: string;
    binNumber?: string;
    fraudStatus?: number;
    mdStatus?: number;
    itemTransactions?: unknown[];
  }

  interface RefundRequest {
    locale?: string;
    conversationId: string;
    paymentTransactionId: string;
    price: string;
    currency: string;
    ip?: string;
  }

  interface RefundResult extends IyzipayBaseResult {
    paymentId?: string;
    paymentTransactionId?: string;
    price?: string;
  }

  interface CancelRequest {
    locale?: string;
    conversationId: string;
    paymentId: string;
    ip?: string;
  }

  interface CancelResult extends IyzipayBaseResult {
    paymentId?: string;
    price?: string;
  }

  class Iyzipay {
    constructor(config: IyzipayConfig);

    static LOCALE: { TR: string; EN: string };
    static CURRENCY: { TRY: string; EUR: string; USD: string; GBP: string };
    static PAYMENT_GROUP: {
      PRODUCT: string;
      LISTING: string;
      SUBSCRIPTION: string;
    };
    static BASKET_ITEM_TYPE: { PHYSICAL: string; VIRTUAL: string };
    static PAYMENT_CHANNEL: { WEB: string; MOBILE: string };

    checkoutFormInitialize: {
      create(
        request: CheckoutFormInitializeRequest,
        callback: IyzipayCallback<CheckoutFormInitializeResult>,
      ): void;
    };

    checkoutForm: {
      retrieve(
        request: { locale?: string; conversationId: string; token: string },
        callback: IyzipayCallback<CheckoutFormRetrieveResult>,
      ): void;
    };

    refund: {
      create(
        request: RefundRequest,
        callback: IyzipayCallback<RefundResult>,
      ): void;
    };

    cancel: {
      create(
        request: CancelRequest,
        callback: IyzipayCallback<CancelResult>,
      ): void;
    };
  }

  export = Iyzipay;
}
