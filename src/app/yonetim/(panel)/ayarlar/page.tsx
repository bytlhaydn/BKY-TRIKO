import { prisma } from "@/lib/prisma";
import { isPaymentConfigured } from "@/lib/payment";
import { AdminSettingsForm } from "@/components/admin-settings-form";

export default async function AdminSettingsPage() {
  const settings = await prisma.setting.findMany();
  const values = Object.fromEntries(
    settings.map((setting) => [setting.key, setting.value]),
  );

  return (
    <div>
      <h1 className="font-display text-2xl text-ink">Ayarlar</h1>
      <p className="mt-1 text-sm text-ink-muted">
        Kargo, iletişim ve firma bilgileri.
      </p>

      {!isPaymentConfigured() && (
        <p className="mt-5 max-w-xl border border-warning/40 bg-warning/5 px-4 py-3 text-sm text-warning">
          iyzico anahtarları girilmemiş. Ödeme alabilmek için sunucudaki .env
          dosyasına IYZICO_API_KEY ve IYZICO_SECRET_KEY değerlerini ekleyin.
        </p>
      )}

      <div className="mt-6">
        <AdminSettingsForm values={values} />
      </div>
    </div>
  );
}
