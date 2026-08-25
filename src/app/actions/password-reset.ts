"use server";

import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";

import { prisma } from "@/lib/prisma";
import { sendMail, passwordResetMail } from "@/lib/mail";
import { forgotPasswordSchema, resetPasswordSchema } from "@/lib/validations";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

export type ResetFormState = {
  error?: string;
  success?: string;
  fieldErrors?: Record<string, string>;
};

const TOKEN_TTL_MS = 60 * 60 * 1000; // 1 saat

/**
 * Token veritabanında düz değil, SHA-256 özeti olarak saklanır. Veritabanı
 * sızsa bile eldeki kayıtla şifre sıfırlanamaz.
 */
function hashToken(token: string) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

function collectErrors(issues: { path: PropertyKey[]; message: string }[]) {
  const fieldErrors: Record<string, string> = {};
  for (const issue of issues) {
    const key = String(issue.path[0]);
    fieldErrors[key] ??= issue.message;
  }
  return fieldErrors;
}

export async function requestPasswordReset(
  _prevState: ResetFormState,
  formData: FormData,
): Promise<ResetFormState> {
  const parsed = forgotPasswordSchema.safeParse({
    email: formData.get("email"),
  });

  if (!parsed.success) {
    return { fieldErrors: collectErrors(parsed.error.issues) };
  }

  const { email } = parsed.data;

  // Hesap var mı yok mu bilgisi dışarı sızmamalı: yanıt her durumda aynı.
  const genericSuccess: ResetFormState = {
    success:
      "Bu adrese kayıtlı bir hesap varsa şifre sıfırlama bağlantısı gönderildi. Gelen kutunuzu kontrol edin.",
  };

  // IP ve e-posta başına ayrı limit: biri hem tek bir kurbanı e-posta
  // bombardımanına tutmayı hem de farklı adresleri denemeyi zorlaştırır.
  // Limit aşılsa bile yanıt genericSuccess ile aynı - aksi halde limitin
  // kendisi hesap varlığını sızdırır.
  const ip = await getClientIp();
  const ipOk = checkRateLimit(`pwreset-ip:${ip}`, 5, 60 * 60 * 1000);
  const emailOk = checkRateLimit(`pwreset-email:${email}`, 3, 60 * 60 * 1000);
  if (!ipOk || !emailOk) return genericSuccess;

  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true, isActive: true },
  });

  if (!user || !user.isActive) return genericSuccess;

  // Bekleyen eski talepleri geçersiz kıl.
  await prisma.verificationToken.deleteMany({ where: { identifier: email } });

  const token = crypto.randomBytes(32).toString("hex");

  await prisma.verificationToken.create({
    data: {
      identifier: email,
      token: hashToken(token),
      expires: new Date(Date.now() + TOKEN_TTL_MS),
    },
  });

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const resetUrl = `${siteUrl}/sifre-sifirla?token=${token}`;

  await sendMail({
    to: email,
    subject: "BKY Triko - Şifre sıfırlama",
    html: passwordResetMail(resetUrl),
  });

  return genericSuccess;
}

export async function resetPassword(
  _prevState: ResetFormState,
  formData: FormData,
): Promise<ResetFormState> {
  const parsed = resetPasswordSchema.safeParse({
    token: formData.get("token"),
    password: formData.get("password"),
    passwordConfirm: formData.get("passwordConfirm"),
  });

  if (!parsed.success) {
    return { fieldErrors: collectErrors(parsed.error.issues) };
  }

  const { token, password } = parsed.data;

  const record = await prisma.verificationToken.findUnique({
    where: { token: hashToken(token) },
  });

  if (!record) {
    return {
      error:
        "Bağlantı geçersiz. Bağlantı daha önce kullanılmış olabilir; yeni bir talep oluşturun.",
    };
  }

  if (record.expires < new Date()) {
    await prisma.verificationToken.deleteMany({
      where: { identifier: record.identifier },
    });
    return {
      error: "Bağlantının süresi dolmuş. Lütfen yeni bir talep oluşturun.",
    };
  }

  const user = await prisma.user.findUnique({
    where: { email: record.identifier },
    select: { id: true },
  });

  if (!user) {
    return { error: "Hesap bulunamadı." };
  }

  await prisma.$transaction(async (tx) => {
    await tx.user.update({
      where: { id: user.id },
      data: { passwordHash: await bcrypt.hash(password, 12) },
    });

    // Token tek kullanımlık.
    await tx.verificationToken.deleteMany({
      where: { identifier: record.identifier },
    });
  });

  redirect("/giris?sifirlandi=1");
}
