"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

import { saveSettings } from "@/app/actions/admin-catalog";
import { cn } from "@/lib/utils";

const inputClass =
  "mt-1 w-full border border-border bg-cream px-3 py-2 text-sm outline-none focus:border-ink";

export function AdminSettingsForm({
  values,
}: {
  values: Record<string, string>;
}) {
  const router = useRouter();
  const [feedback, setFeedback] = useState<{ ok: boolean; message: string } | null>(
    null,
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isPending, startTransition] = useTransition();

  function submit(formData: FormData) {
    setFeedback(null);
    setErrors({});

    startTransition(async () => {
      const result = await saveSettings(formData);
      setFeedback({ ok: result.ok, message: result.message ?? "" });
      setErrors(result.fieldErrors ?? {});
      if (result.ok) router.refresh();
    });
  }

  return (
    <form action={submit} className="max-w-xl">
      {feedback && (
        <p
          role="status"
          className={cn(
            "mb-5 border px-4 py-3 text-sm",
            feedback.ok
              ? "border-success/40 bg-success/5 text-success"
              : "border-danger/40 bg-danger/5 text-danger",
          )}
        >
          {feedback.message}
        </p>
      )}

      <section className="border border-border bg-shell p-5">
        <h2 className="text-sm font-medium text-ink">Kargo</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <label>
            <span className="text-sm text-ink-soft">Kargo Ücreti (TL)</span>
            <input
              name="default_shipping_cost"
              defaultValue={values.default_shipping_cost ?? "99.90"}
              className={inputClass}
            />
            {errors.default_shipping_cost && (
              <span className="mt-1 block text-xs text-danger">
                {errors.default_shipping_cost}
              </span>
            )}
          </label>

          <label>
            <span className="text-sm text-ink-soft">
              Ücretsiz Kargo Limiti (TL)
            </span>
            <input
              name="free_shipping_threshold"
              defaultValue={values.free_shipping_threshold ?? "1500"}
              className={inputClass}
            />
            {errors.free_shipping_threshold && (
              <span className="mt-1 block text-xs text-danger">
                {errors.free_shipping_threshold}
              </span>
            )}
          </label>
        </div>
        <p className="mt-3 text-xs text-ink-muted">
          Sepet tutarı limiti geçtiğinde kargo ücretsiz olur.
        </p>
      </section>

      <section className="mt-6 border border-border bg-shell p-5">
        <h2 className="text-sm font-medium text-ink">İletişim</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <label>
            <span className="text-sm text-ink-soft">Telefon</span>
            <input
              name="store_phone"
              defaultValue={values.store_phone ?? ""}
              className={inputClass}
            />
          </label>

          <label>
            <span className="text-sm text-ink-soft">E-posta</span>
            <input
              name="store_email"
              type="email"
              defaultValue={values.store_email ?? ""}
              className={inputClass}
            />
          </label>
        </div>
      </section>

      <section className="mt-6 border border-border bg-shell p-5">
        <h2 className="text-sm font-medium text-ink">Firma Bilgileri</h2>
        <p className="mt-1 text-xs text-ink-muted">
          İletişim sayfası ve yasal metinlerdeki (sözleşme, KVKK) firma
          bilgileri buradan doldurulur.
        </p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="sm:col-span-2">
            <span className="text-sm text-ink-soft">Firma Ünvanı</span>
            <input
              name="store_legal_name"
              defaultValue={values.store_legal_name ?? ""}
              className={inputClass}
            />
          </label>

          <label className="sm:col-span-2">
            <span className="text-sm text-ink-soft">Açık Adres</span>
            <input
              name="store_address"
              defaultValue={values.store_address ?? ""}
              className={inputClass}
            />
          </label>

          <label>
            <span className="text-sm text-ink-soft">MERSİS / Vergi No</span>
            <input
              name="store_tax_id"
              defaultValue={values.store_tax_id ?? ""}
              className={inputClass}
            />
          </label>
        </div>
      </section>

      <button
        type="submit"
        disabled={isPending}
        className="mt-6 bg-brand-dark px-7 py-3 text-sm text-white hover:bg-brand-deep disabled:opacity-60"
      >
        {isPending ? "Kaydediliyor..." : "Ayarları Kaydet"}
      </button>
    </form>
  );
}
