import "server-only";

import crypto from "node:crypto";
import Iyzipay from "iyzipay";

import { toIyzicoPrice, toKurus, toNumber } from "@/lib/money";
import type {
  CheckoutInitRequest,
  CheckoutInitResult,
  CheckoutVerifyResult,
  PaymentProvider,
  RefundResult,
} from "@/lib/payment/types";

/**
 * iyzico "Ödeme Formu" (checkout form) entegrasyonu.
 *
 * Kart bilgisi hiçbir zaman bizim sunucumuza uğramaz; müşteri iyzico'nun
 * barındırdığı formda kartını girer. Bu, PCI-DSS yükümlülüğünü iyzico'da
 * bırakır ve 3D Secure ile taksit desteğini hazır getirir.
 */

function createClient() {
  const apiKey = process.env.IYZICO_API_KEY;
  const secretKey = process.env.IYZICO_SECRET_KEY;
  const uri = process.env.IYZICO_BASE_URL;

  if (!apiKey || !secretKey || !uri) {
    throw new Error(
      "iyzico anahtarları tanımlı değil. .env dosyasına IYZICO_API_KEY, IYZICO_SECRET_KEY ve IYZICO_BASE_URL girin.",
    );
  }

  return new Iyzipay({ apiKey, secretKey, uri });
}

/** SDK callback tabanlı; Promise'e çeviriyoruz. */
function promisify<TRequest, TResult>(
  method: (request: TRequest, callback: (error: Error | null, result: TResult) => void) => void,
  request: TRequest,
): Promise<TResult> {
  return new Promise((resolve, reject) => {
    method(request, (error, result) => {
      if (error) reject(error);
      else resolve(result);
    });
  });
}

/**
 * iyzico yanıtlarını HMAC-SHA256 ile imzalar. Doğrulama, callback'e sahte
 * istek atılarak siparişin ödenmiş gösterilmesini engeller.
 */
function verifySignature(params: (string | number | null | undefined)[], signature: string | undefined) {
  const secretKey = process.env.IYZICO_SECRET_KEY;
  if (!secretKey || !signature) return false;

  const expected = crypto
    .createHmac("sha256", secretKey)
    .update(params.map((value) => value ?? "").join(":"))
    .digest("hex");

  const expectedBuffer = Buffer.from(expected, "utf8");
  const actualBuffer = Buffer.from(signature, "utf8");

  if (expectedBuffer.length !== actualBuffer.length) return false;
  return crypto.timingSafeEqual(expectedBuffer, actualBuffer);
}

/**
 * iyzico her alıcı için kimlik numarası ister. Bireysel faturada müşterinin
 * TCKN'si gelir; girilmediyse sandbox/test için kabul edilen değer kullanılır.
 */
const FALLBACK_IDENTITY = "11111111111";

function splitName(fullName: string) {
  const parts = fullName.trim().split(/\s+/);
  if (parts.length === 1) return { name: parts[0], surname: parts[0] };
  return {
    name: parts.slice(0, -1).join(" "),
    surname: parts[parts.length - 1],
  };
}

export class IyzicoProvider implements PaymentProvider {
  readonly name = "iyzico";

  async initializeCheckout(
    request: CheckoutInitRequest,
  ): Promise<CheckoutInitResult> {
    const client = createClient();
    const { name, surname } = splitName(request.buyer.name);

    // iyzico, sepet kalemlerinin toplamının price ile birebir eşleşmesini
    // şart koşar. Yuvarlama farkı olursa istek reddedilir.
    const itemsTotalKurus = request.items.reduce(
      (total, item) => total + toKurus(item.price),
      0,
    );
    if (itemsTotalKurus !== toKurus(request.price)) {
      return {
        ok: false,
        errorMessage: `Sepet toplamı tutarsız (kalemler: ${itemsTotalKurus}, beklenen: ${toKurus(request.price)}).`,
        raw: null,
      };
    }

    try {
      const result = await promisify(
        client.checkoutFormInitialize.create.bind(client.checkoutFormInitialize),
        {
          locale: Iyzipay.LOCALE.TR,
          conversationId: request.conversationId,
          price: toIyzicoPrice(request.price),
          paidPrice: toIyzicoPrice(request.paidPrice),
          currency: Iyzipay.CURRENCY.TRY,
          basketId: request.basketId,
          paymentGroup: Iyzipay.PAYMENT_GROUP.PRODUCT,
          callbackUrl: request.callbackUrl,
          buyer: {
            id: request.buyer.id,
            name,
            surname,
            gsmNumber: request.buyer.phone,
            email: request.buyer.email,
            identityNumber: request.buyer.identityNumber || FALLBACK_IDENTITY,
            registrationAddress: request.buyer.registrationAddress,
            ip: request.buyer.ip,
            city: request.buyer.city,
            country: "Turkey",
            zipCode: request.buyer.zipCode ?? undefined,
          },
          shippingAddress: {
            contactName: request.shippingAddress.contactName,
            city: request.shippingAddress.city,
            country: "Turkey",
            address: request.shippingAddress.address,
            zipCode: request.shippingAddress.zipCode ?? undefined,
          },
          billingAddress: {
            contactName: request.billingAddress.contactName,
            city: request.billingAddress.city,
            country: "Turkey",
            address: request.billingAddress.address,
            zipCode: request.billingAddress.zipCode ?? undefined,
          },
          basketItems: request.items.map((item) => ({
            id: item.id,
            name: item.name.slice(0, 100),
            category1: item.category,
            itemType: Iyzipay.BASKET_ITEM_TYPE.PHYSICAL,
            price: toIyzicoPrice(item.price),
          })),
        },
      );

      if (result.status !== "success" || !result.token) {
        return {
          ok: false,
          errorCode: result.errorCode,
          errorMessage:
            result.errorMessage ?? "Ödeme sayfası başlatılamadı.",
          raw: result,
        };
      }

      if (!verifySignature([result.conversationId, result.token], result.signature)) {
        return {
          ok: false,
          errorMessage: "iyzico yanıtının imzası doğrulanamadı.",
          raw: result,
        };
      }

      return {
        ok: true,
        token: result.token,
        paymentPageUrl: result.paymentPageUrl ?? null,
        formContent: result.checkoutFormContent ?? null,
        raw: result,
      };
    } catch (error) {
      return {
        ok: false,
        errorMessage:
          error instanceof Error ? error.message : "iyzico ile iletişim kurulamadı.",
        raw: null,
      };
    }
  }

  async verifyCheckout(
    token: string,
    conversationId: string,
  ): Promise<CheckoutVerifyResult> {
    const client = createClient();

    try {
      const result = await promisify(
        client.checkoutForm.retrieve.bind(client.checkoutForm),
        { locale: Iyzipay.LOCALE.TR, conversationId, token },
      );

      const signatureValid = verifySignature(
        [
          result.paymentStatus,
          result.paymentId,
          result.currency,
          result.basketId,
          result.conversationId,
          result.paidPrice,
          result.price,
          result.token,
        ],
        result.signature,
      );

      if (!signatureValid) {
        return {
          ok: false,
          signatureInvalid: true,
          errorMessage: "Ödeme yanıtının imzası doğrulanamadı.",
          raw: result,
        };
      }

      if (result.status !== "success" || result.paymentStatus !== "SUCCESS") {
        return {
          ok: false,
          errorCode: result.errorCode,
          errorMessage:
            result.errorMessage ??
            (result.paymentStatus === "FAILURE"
              ? "Ödeme bankadan onay almadı."
              : `Ödeme tamamlanmadı (${result.paymentStatus ?? "bilinmiyor"}).`),
          raw: result,
        };
      }

      return {
        ok: true,
        paymentId: String(result.paymentId),
        paidPrice: toNumber(result.paidPrice),
        installment: result.installment ?? 1,
        cardFamily: result.cardFamily ?? null,
        cardLastFour: result.lastFourDigits ?? null,
        basketId: result.basketId ?? null,
        raw: result,
      };
    } catch (error) {
      return {
        ok: false,
        errorMessage:
          error instanceof Error ? error.message : "Ödeme doğrulanamadı.",
        raw: null,
      };
    }
  }

  /**
   * İade, ödeme kalemi (paymentTransactionId) bazında yapılır. Sipariş
   * tamamen iade edilecekse her kalem için ayrı ayrı çağrılmalıdır.
   */
  async refund(
    paymentTransactionId: string,
    amount: number,
    conversationId: string,
  ): Promise<RefundResult> {
    const client = createClient();

    try {
      const result = await promisify(client.refund.create.bind(client.refund), {
        locale: Iyzipay.LOCALE.TR,
        conversationId,
        paymentTransactionId,
        price: toIyzicoPrice(amount),
        currency: Iyzipay.CURRENCY.TRY,
      });

      if (result.status !== "success") {
        return {
          ok: false,
          errorMessage: result.errorMessage ?? "İade işlemi başarısız.",
          raw: result,
        };
      }

      return { ok: true, refundedPrice: toNumber(result.price), raw: result };
    } catch (error) {
      return {
        ok: false,
        errorMessage:
          error instanceof Error ? error.message : "İade isteği gönderilemedi.",
        raw: null,
      };
    }
  }
}
