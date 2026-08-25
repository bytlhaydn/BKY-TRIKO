import "server-only";

import nodemailer from "nodemailer";

import { formatPrice } from "@/lib/money";

/**
 * E-posta gönderimi.
 *
 * SMTP bilgileri girilmemişse hata vermek yerine e-postayı konsola yazar.
 * Böylece şifre sıfırlama gibi akışlar, mail sunucusu ayarlanmadan önce de
 * geliştirme ortamında baştan sona test edilebilir.
 */

export function isMailConfigured() {
  return Boolean(
    process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASSWORD,
  );
}

let transporter: nodemailer.Transporter | null = null;

function getTransporter() {
  if (transporter) return transporter;

  const port = Number(process.env.SMTP_PORT ?? 587);

  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    // 465 dışındaki portlarda bağlantı STARTTLS ile yükseltilir.
    secure: port === 465,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASSWORD,
    },
  });

  return transporter;
}

export type MailMessage = {
  to: string;
  subject: string;
  html: string;
  text?: string;
};

export async function sendMail(message: MailMessage): Promise<boolean> {
  if (!isMailConfigured()) {
    console.warn(
      [
        "",
        "─".repeat(70),
        "SMTP ayarlanmadigi icin e-posta GONDERILMEDI.",
        `  Alici : ${message.to}`,
        `  Konu  : ${message.subject}`,
        "",
        message.text ?? stripHtml(message.html),
        "─".repeat(70),
        "",
      ].join("\n"),
    );
    return false;
  }

  try {
    await getTransporter().sendMail({
      from: process.env.MAIL_FROM ?? "BKY Triko <noreply@bkytriko.com>",
      to: message.to,
      subject: message.subject,
      html: message.html,
      text: message.text ?? stripHtml(message.html),
    });
    return true;
  } catch (error) {
    // E-posta gönderilemedi diye kullanıcının işlemi başarısız olmamalı.
    console.error("E-posta gonderilemedi:", error);
    return false;
  }
}

function stripHtml(html: string) {
  return html
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/p>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/**
 * Tüm e-postalarda ortak çerçeve.
 *
 * Renkler burada sabit yazılır: e-posta istemcileri CSS değişkenlerini
 * desteklemiyor. Değerler globals.css'teki marka paletiyle aynı tutulmalı.
 */
export function mailLayout(title: string, body: string) {
  return `
<div style="background:#f1f4f1;padding:32px 16px;font-family:Helvetica,Arial,sans-serif;color:#16211b">
  <div style="max-width:520px;margin:0 auto;background:#ffffff;border:1px solid #cbd5cd">
    <div style="padding:24px;border-bottom:3px solid #189048;text-align:center">
      <div style="font-size:22px;letter-spacing:4px;font-weight:700;color:#189048">BKY</div>
      <div style="font-size:10px;letter-spacing:6px;color:#5f6d65">TRİKO</div>
    </div>
    <div style="padding:28px 24px">
      <h1 style="margin:0 0 16px;font-size:18px;font-weight:600;color:#16211b">${title}</h1>
      ${body}
    </div>
    <div style="padding:16px 24px;border-top:1px solid #cbd5cd;font-size:11px;color:#5f6d65;text-align:center">
      Bu e-posta BKY Triko tarafından gönderilmiştir.
    </div>
  </div>
</div>`.trim();
}

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export type OrderMailItem = {
  productName: string;
  variantSize: string;
  variantColor: string;
  quantity: number;
  totalPrice: unknown;
};

export type OrderMailData = {
  orderNumber: string;
  items: OrderMailItem[];
  subtotal: unknown;
  discountAmount: unknown;
  shippingCost: unknown;
  total: unknown;
  shippingFullName: string;
  shippingAddress: string;
  shippingDistrict: string;
  shippingCity: string;
};

function orderItemsRows(items: OrderMailItem[]) {
  return items
    .map(
      (item) => `
<tr>
  <td style="padding:8px 0;border-bottom:1px solid #e4efe7;font-size:13px;color:#16211b">
    ${item.productName}
    <div style="font-size:11px;color:#5f6d65">${item.variantSize} · ${item.variantColor} · ${item.quantity} adet</div>
  </td>
  <td style="padding:8px 0;border-bottom:1px solid #e4efe7;font-size:13px;color:#16211b;text-align:right;white-space:nowrap">
    ${formatPrice(item.totalPrice)}
  </td>
</tr>`,
    )
    .join("");
}

function orderSummaryRow(label: string, value: string, strong = false) {
  const weight = strong ? "font-weight:700" : "";
  return `
<tr>
  <td style="padding:4px 0;font-size:13px;color:#4c5a52;${weight}">${label}</td>
  <td style="padding:4px 0;font-size:13px;color:#16211b;text-align:right;${weight}">${value}</td>
</tr>`;
}

/** Ödeme onaylandığında gönderilen sipariş özeti. */
export function orderConfirmationMail(order: OrderMailData) {
  const orderUrl = `${siteUrl}/siparis/${order.orderNumber}`;
  const discount = Number(order.discountAmount ?? 0);

  return mailLayout(
    "Siparişiniz alındı",
    `
<p style="margin:0 0 16px;font-size:14px;line-height:1.6">
  <strong>#${order.orderNumber}</strong> numaralı siparişinizin ödemesi alındı,
  hazırlanmaya başlanacak.
</p>

<table style="width:100%;border-collapse:collapse;margin:0 0 16px">
  ${orderItemsRows(order.items)}
</table>

<table style="width:100%;border-collapse:collapse;margin:0 0 20px">
  ${orderSummaryRow("Ara toplam", formatPrice(order.subtotal))}
  ${discount > 0 ? orderSummaryRow("İndirim", `-${formatPrice(discount)}`) : ""}
  ${orderSummaryRow("Kargo", Number(order.shippingCost) > 0 ? formatPrice(order.shippingCost) : "Ücretsiz")}
  ${orderSummaryRow("Toplam", formatPrice(order.total), true)}
</table>

<p style="margin:0 0 4px;font-size:13px;font-weight:600;color:#16211b">Teslimat Adresi</p>
<p style="margin:0 0 20px;font-size:13px;line-height:1.6;color:#4c5a52">
  ${order.shippingFullName}<br>
  ${order.shippingAddress}<br>
  ${order.shippingDistrict} / ${order.shippingCity}
</p>

<p style="margin:0 0 20px">
  <a href="${orderUrl}" style="display:inline-block;background:#0f6b36;color:#ffffff;padding:12px 24px;text-decoration:none;font-size:14px;font-weight:600">
    Siparişimi Görüntüle
  </a>
</p>`,
  );
}

const CARRIER_LABELS: Record<string, string> = {
  aras: "Aras Kargo",
  yurtici: "Yurtiçi Kargo",
  mng: "MNG Kargo",
  ptt: "PTT Kargo",
};

/** Kargoya verildiğinde gönderilen takip bilgisi. */
export function orderShippedMail(order: {
  orderNumber: string;
  carrier: string;
  trackingNumber: string;
  trackingUrl: string | null;
}) {
  const orderUrl = `${siteUrl}/siparis/${order.orderNumber}`;
  const carrierLabel = CARRIER_LABELS[order.carrier] ?? order.carrier;

  return mailLayout(
    "Siparişiniz kargoya verildi",
    `
<p style="margin:0 0 16px;font-size:14px;line-height:1.6">
  <strong>#${order.orderNumber}</strong> numaralı siparişiniz ${carrierLabel} ile
  yola çıktı.
</p>
<p style="margin:0 0 4px;font-size:13px;color:#4c5a52">Takip numarası</p>
<p style="margin:0 0 20px;font-size:15px;font-weight:600;color:#16211b">${order.trackingNumber}</p>
<p style="margin:0 0 12px">
  <a href="${order.trackingUrl ?? orderUrl}" style="display:inline-block;background:#0f6b36;color:#ffffff;padding:12px 24px;text-decoration:none;font-size:14px;font-weight:600">
    Kargomu Takip Et
  </a>
</p>
<p style="margin:0;font-size:12px;color:#5f6d65">
  Sipariş detayları: <a href="${orderUrl}" style="color:#0f6b36">${orderUrl}</a>
</p>`,
  );
}

/** Şifre sıfırlama bağlantısı. */
export function passwordResetMail(resetUrl: string) {
  return mailLayout(
    "Şifre sıfırlama talebi",
    `
<p style="margin:0 0 16px;font-size:14px;line-height:1.6">
  Hesabınız için şifre sıfırlama talebinde bulunuldu. Yeni şifrenizi
  belirlemek için aşağıdaki bağlantıya tıklayın:
</p>
<p style="margin:0 0 20px">
  <a href="${resetUrl}" style="display:inline-block;background:#0f6b36;color:#ffffff;padding:12px 24px;text-decoration:none;font-size:14px;font-weight:600">
    Şifremi Sıfırla
  </a>
</p>
<p style="margin:0 0 8px;font-size:12px;line-height:1.6;color:#4c5a52">
  Bağlantı <strong>1 saat</strong> geçerlidir ve yalnızca bir kez kullanılabilir.
</p>
<p style="margin:0;font-size:12px;line-height:1.6;color:#4c5a52">
  Bu talebi siz yapmadıysanız bu e-postayı yok sayabilirsiniz; şifreniz değişmez.
</p>
<p style="margin:16px 0 0;font-size:11px;color:#5f6d65;word-break:break-all">
  Bağlantı çalışmazsa: ${resetUrl}
</p>`,
  );
}
