"use server";

import { AuthError } from "next-auth";
import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";

import { signIn, signOut } from "@/auth";
import { prisma } from "@/lib/prisma";
import { mergeGuestCartIntoUser } from "@/lib/cart";
import { loginSchema, registerSchema } from "@/lib/validations";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

export type AuthFormState = {
  error?: string;
  fieldErrors?: Record<string, string>;
};

/** Açık yönlendirme (open redirect) engeli: sadece site içi yollara izin ver. */
function safeRedirectPath(value: FormDataEntryValue | null): string {
  const path = typeof value === "string" ? value : "";
  if (path.startsWith("/") && !path.startsWith("//")) return path;
  return "/hesabim";
}

export async function loginAction(
  _prevState: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0]);
      fieldErrors[key] ??= issue.message;
    }
    return { fieldErrors };
  }

  // IP başına 10 deneme / 10 dakika: şifre denemesi script'lenemesin.
  const ip = await getClientIp();
  if (!checkRateLimit(`login:${ip}`, 10, 10 * 60 * 1000)) {
    return { error: "Çok fazla başarısız deneme. Lütfen birkaç dakika sonra tekrar deneyin." };
  }

  const target = safeRedirectPath(formData.get("devam"));

  try {
    // redirect:false -> yönlendirmeyi kendimiz yapıyoruz ki araya sepet
    // birleştirmesini sokabilelim.
    await signIn("credentials", { ...parsed.data, redirect: false });
  } catch (error) {
    if (error instanceof AuthError) {
      return { error: "E-posta veya şifre hatalı." };
    }
    throw error;
  }

  // Buraya ulaştıysak giriş başarılı; misafir sepetini üyeye taşı.
  const user = await prisma.user.findUnique({
    where: { email: parsed.data.email },
    select: { id: true, role: true },
  });

  if (user) {
    await mergeGuestCartIntoUser(user.id);
  }

  redirect(user?.role === "ADMIN" && target === "/hesabim" ? "/yonetim" : target);
}

export async function registerAction(
  _prevState: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const parsed = registerSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    phone: formData.get("phone") ?? "",
    password: formData.get("password"),
    passwordConfirm: formData.get("passwordConfirm"),
  });

  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0]);
      fieldErrors[key] ??= issue.message;
    }
    return { fieldErrors };
  }

  const { name, email, phone, password } = parsed.data;

  const existing = await prisma.user.findUnique({
    where: { email },
    select: { id: true },
  });

  if (existing) {
    return { fieldErrors: { email: "Bu e-posta adresi zaten kayıtlı." } };
  }

  const user = await prisma.user.create({
    data: {
      name,
      email,
      phone: phone || null,
      passwordHash: await bcrypt.hash(password, 12),
      role: "CUSTOMER",
    },
    select: { id: true },
  });

  try {
    await signIn("credentials", { email, password, redirect: false });
  } catch (error) {
    if (error instanceof AuthError) {
      // Hesap açıldı ama otomatik giriş başarısız; kullanıcıyı giriş sayfasına al.
      redirect("/giris");
    }
    throw error;
  }

  await mergeGuestCartIntoUser(user.id);
  redirect(safeRedirectPath(formData.get("devam")));
}

export async function logoutAction() {
  await signOut({ redirectTo: "/" });
}
