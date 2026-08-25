import "server-only";

import { prisma } from "@/lib/prisma";
import { fromKurus, toKurus, toNumber } from "@/lib/money";

export type CouponCheck =
  | {
      ok: true;
      couponId: string;
      code: string;
      discount: number;
    }
  | { ok: false; message: string };

/**
 * Kupon geçerliliğini ve indirim tutarını hesaplar.
 *
 * Checkout'ta iki kez çağrılır: kullanıcı kodu girdiğinde (önizleme) ve sipariş
 * oluşturulurken (kesin kontrol). İkincisi olmadan, önizleme ile ödeme arasında
 * kuponun süresi dolsa bile indirim uygulanmış olurdu.
 */
export async function validateCoupon(
  code: string,
  subtotal: number,
  userId?: string | null,
): Promise<CouponCheck> {
  const normalized = code.trim().toUpperCase();
  if (!normalized) return { ok: false, message: "Kupon kodu girin." };

  const coupon = await prisma.coupon.findUnique({
    where: { code: normalized },
  });

  if (!coupon || !coupon.isActive) {
    return { ok: false, message: "Kupon kodu geçersiz." };
  }

  const now = new Date();
  if (coupon.startsAt && coupon.startsAt > now) {
    return { ok: false, message: "Bu kupon henüz kullanıma açılmadı." };
  }
  if (coupon.endsAt && coupon.endsAt < now) {
    return { ok: false, message: "Bu kuponun süresi dolmuş." };
  }

  if (coupon.usageLimit !== null && coupon.usedCount >= coupon.usageLimit) {
    return { ok: false, message: "Bu kuponun kullanım hakkı dolmuş." };
  }

  const minOrder = coupon.minOrderAmount ? toKurus(coupon.minOrderAmount) : 0;
  if (minOrder > 0 && toKurus(subtotal) < minOrder) {
    return {
      ok: false,
      message: `Bu kupon en az ${fromKurus(minOrder).toLocaleString("tr-TR")} TL tutarındaki siparişlerde geçerli.`,
    };
  }

  if (coupon.perUserLimit !== null) {
    if (!userId) {
      return {
        ok: false,
        message: "Bu kuponu kullanmak için giriş yapmalısınız.",
      };
    }
    const usedByUser = await prisma.order.count({
      where: {
        userId,
        couponId: coupon.id,
        status: { notIn: ["CANCELLED", "PENDING"] },
      },
    });
    if (usedByUser >= coupon.perUserLimit) {
      return { ok: false, message: "Bu kuponu daha önce kullandınız." };
    }
  }

  // --- İndirim tutarı ---
  const subtotalKurus = toKurus(subtotal);
  let discountKurus: number;

  if (coupon.type === "PERCENTAGE") {
    discountKurus = Math.round((subtotalKurus * toNumber(coupon.value)) / 100);
    if (coupon.maxDiscount) {
      discountKurus = Math.min(discountKurus, toKurus(coupon.maxDiscount));
    }
  } else {
    discountKurus = toKurus(coupon.value);
  }

  // İndirim sepet tutarını aşamaz
  discountKurus = Math.min(discountKurus, subtotalKurus);

  return {
    ok: true,
    couponId: coupon.id,
    code: coupon.code,
    discount: fromKurus(discountKurus),
  };
}
