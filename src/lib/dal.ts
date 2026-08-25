import "server-only";

import { cache } from "react";
import { redirect } from "next/navigation";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

/**
 * Data Access Layer.
 *
 * Yetki kontrolünün asıl yapıldığı yer burası. proxy.ts sadece iyimser bir
 * yönlendirme yapar; korunan her veri erişimi bu fonksiyonlardan geçmeli.
 * Rol bilgisi JWT yerine veritabanından okunur - yetkisi alınmış bir admin
 * elindeki eski token ile panele girememeli.
 */

/** Oturumdaki kullanıcıyı veritabanından okur. İstek başına tek sorgu. */
export const getCurrentUser = cache(async () => {
  const session = await auth();
  if (!session?.user?.id) return null;

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      id: true,
      email: true,
      name: true,
      phone: true,
      role: true,
      isActive: true,
    },
  });

  if (!user || !user.isActive) return null;
  return user;
});

/** Giriş yapılmamışsa /giris sayfasına yönlendirir. */
export async function requireAuth(callbackPath?: string) {
  const user = await getCurrentUser();
  if (!user) {
    const target = callbackPath
      ? `/giris?devam=${encodeURIComponent(callbackPath)}`
      : "/giris";
    redirect(target);
  }
  return user;
}

/** Admin değilse ana sayfaya atar. Panelin tüm sayfaları bunu çağırır. */
export async function requireAdmin() {
  const user = await getCurrentUser();
  if (!user) redirect("/giris?devam=/yonetim");
  if (user.role !== "ADMIN") redirect("/");
  return user;
}

/** Rol kontrolünü yönlendirmeden yapmak isteyen yerler için. */
export async function isAdmin() {
  const user = await getCurrentUser();
  return user?.role === "ADMIN";
}
