"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { findOrderByNumberAndEmail, ORDER_ACCESS_COOKIE } from "@/lib/orders";

export type TrackingState = { error?: string };

/**
 * Misafir sipariş takibi.
 *
 * Sipariş no + e-posta doğrulanınca kısa ömürlü erişim çerezi verilir ve
 * kullanıcı normal sipariş detay sayfasına yönlendirilir. Böylece yetki
 * kontrolü tek yerde (getOrderForViewer) kalır.
 */
export async function trackOrder(
  _prevState: TrackingState,
  formData: FormData,
): Promise<TrackingState> {
  const orderNumber = String(formData.get("orderNumber") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();

  if (!orderNumber || !email) {
    return { error: "Sipariş numarası ve e-posta adresi gerekli." };
  }

  const order = await findOrderByNumberAndEmail(orderNumber, email);

  if (!order) {
    return {
      error:
        "Bu bilgilerle bir sipariş bulunamadı. Sipariş numarasını ve e-posta adresini kontrol edin.",
    };
  }

  const cookieStore = await cookies();
  cookieStore.set(ORDER_ACCESS_COOKIE, order.id, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 2,
    path: "/",
  });

  redirect(`/siparis/${order.orderNumber}`);
}
