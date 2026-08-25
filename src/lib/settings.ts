import "server-only";

import { cache } from "react";

import { prisma } from "@/lib/prisma";
import { toKurus, fromKurus } from "@/lib/money";

/**
 * Mağaza ayarları Setting tablosunda key/value olarak tutulur; admin panelinden
 * kod değiştirmeden güncellenebilir. Tablo boşsa .env değerlerine düşer.
 */

export const getSettings = cache(async () => {
  const rows = await prisma.setting.findMany();
  return new Map(rows.map((row) => [row.key, row.value]));
});

export async function getShippingSettings() {
  const settings = await getSettings();

  const threshold = Number(
    settings.get("free_shipping_threshold") ??
      process.env.FREE_SHIPPING_THRESHOLD ??
      1500,
  );
  const cost = Number(
    settings.get("default_shipping_cost") ??
      process.env.DEFAULT_SHIPPING_COST ??
      99.9,
  );

  return {
    freeShippingThreshold: Number.isFinite(threshold) ? threshold : 1500,
    shippingCost: Number.isFinite(cost) ? cost : 99.9,
  };
}

/**
 * Yasal metinlerde (sözleşme, KVKK, ön bilgilendirme) ve iletişim sayfasında
 * tekrar eden firma bilgileri. Ayarlar'dan doldurulmamışsa köşeli parantezli
 * placeholder'a düşer - ContentPage'deki "şablon metin" uyarısı bu yüzden var.
 */
export async function getCompanyInfo() {
  const settings = await getSettings();

  return {
    legalName: settings.get("store_legal_name") || "[Firma ünvanı]",
    address: settings.get("store_address") || "[Açık adres]",
    phone: settings.get("store_phone") || "[Telefon]",
    email: settings.get("store_email") || "[E-posta]",
    taxId: settings.get("store_tax_id") || "[Numara]",
  };
}

/** Ara toplama göre kargo ücretini hesaplar. */
export function shippingCostFor(
  subtotal: number,
  settings: { freeShippingThreshold: number; shippingCost: number },
) {
  if (subtotal <= 0) return 0;
  return toKurus(subtotal) >= toKurus(settings.freeShippingThreshold)
    ? 0
    : fromKurus(toKurus(settings.shippingCost));
}
