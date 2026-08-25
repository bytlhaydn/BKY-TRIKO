/**
 * Sipariş durumunun görsel karşılıkları.
 *
 * Bu dosya bilerek sunucu bağımlılığı içermez (prisma, dal vb. import etmez):
 * client component'ler de bu etiketleri kullanıyor. Bunlar lib/orders.ts
 * içinde kalsaydı, veritabanı katmanı istemci paketine sızardı.
 */

export const ORDER_STATUS_LABELS: Record<string, string> = {
  PENDING: "Ödeme Bekleniyor",
  PAID: "Ödendi",
  PREPARING: "Hazırlanıyor",
  SHIPPED: "Kargoya Verildi",
  DELIVERED: "Teslim Edildi",
  CANCELLED: "İptal Edildi",
  REFUNDED: "İade Edildi",
};

/** Durum rozetinin rengi. */
export function orderStatusTone(status: string) {
  switch (status) {
    case "DELIVERED":
      return "bg-success/10 text-success border-success/30";
    case "CANCELLED":
    case "REFUNDED":
      return "bg-danger/10 text-danger border-danger/30";
    case "PENDING":
      return "bg-warning/10 text-warning border-warning/30";
    default:
      return "bg-shell text-ink-soft border-border";
  }
}
