"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Plus, Power, X } from "lucide-react";

import { saveCoupon, toggleCoupon } from "@/app/actions/admin-catalog";
import { formatPrice } from "@/lib/money";
import { cn } from "@/lib/utils";

export type CouponRow = {
  id: string;
  code: string;
  type: "PERCENTAGE" | "FIXED";
  value: number;
  minOrderAmount: number | null;
  maxDiscount: number | null;
  usageLimit: number | null;
  usedCount: number;
  perUserLimit: number | null;
  startsAt: string | null;
  endsAt: string | null;
  isActive: boolean;
};

const inputClass =
  "mt-1 w-full border border-border bg-cream px-3 py-2 text-sm outline-none focus:border-ink";

export function AdminCouponManager({ coupons }: { coupons: CouponRow[] }) {
  const router = useRouter();
  const [editing, setEditing] = useState<CouponRow | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; message: string } | null>(
    null,
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isPending, startTransition] = useTransition();

  function submit(formData: FormData) {
    setFeedback(null);
    setErrors({});

    startTransition(async () => {
      const result = await saveCoupon(formData, editing?.id);
      if (result.ok) {
        setFeedback({ ok: true, message: result.message ?? "Kaydedildi." });
        setShowForm(false);
        setEditing(null);
        router.refresh();
      } else {
        setErrors(result.fieldErrors ?? {});
        setFeedback({ ok: false, message: result.message ?? "Kaydedilemedi." });
      }
    });
  }

  return (
    <div>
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

      {!showForm && (
        <button
          type="button"
          onClick={() => {
            setEditing(null);
            setShowForm(true);
          }}
          className="flex items-center gap-1.5 bg-brand-dark px-5 py-2.5 text-sm text-white hover:bg-brand-deep"
        >
          <Plus className="size-4" />
          Yeni Kupon
        </button>
      )}

      {showForm && (
        <form
          action={submit}
          className="border border-border bg-shell p-5"
          key={editing?.id ?? "new"}
        >
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-medium text-ink">
              {editing ? "Kuponu Düzenle" : "Yeni Kupon"}
            </h2>
            <button
              type="button"
              onClick={() => {
                setShowForm(false);
                setEditing(null);
              }}
              className="p-1 text-ink-muted hover:text-ink"
              aria-label="Kapat"
            >
              <X className="size-4" />
            </button>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <label>
              <span className="text-sm text-ink-soft">Kupon Kodu *</span>
              <input
                name="code"
                defaultValue={editing?.code ?? ""}
                required
                placeholder="HOSGELDIN10"
                className={cn(inputClass, "uppercase")}
              />
              {errors.code && (
                <span className="mt-1 block text-xs text-danger">{errors.code}</span>
              )}
            </label>

            <label>
              <span className="text-sm text-ink-soft">İndirim Tipi *</span>
              <select
                name="type"
                defaultValue={editing?.type ?? "PERCENTAGE"}
                className={inputClass}
              >
                <option value="PERCENTAGE">Yüzde (%)</option>
                <option value="FIXED">Sabit Tutar (TL)</option>
              </select>
            </label>

            <label>
              <span className="text-sm text-ink-soft">Değer *</span>
              <input
                name="value"
                type="number"
                step="0.01"
                min="0"
                defaultValue={editing?.value ?? ""}
                required
                className={inputClass}
              />
              {errors.value && (
                <span className="mt-1 block text-xs text-danger">
                  {errors.value}
                </span>
              )}
            </label>

            <label>
              <span className="text-sm text-ink-soft">Min. Sepet Tutarı</span>
              <input
                name="minOrderAmount"
                type="number"
                step="0.01"
                min="0"
                defaultValue={editing?.minOrderAmount ?? ""}
                className={inputClass}
              />
            </label>

            <label>
              <span className="text-sm text-ink-soft">Maks. İndirim</span>
              <input
                name="maxDiscount"
                type="number"
                step="0.01"
                min="0"
                defaultValue={editing?.maxDiscount ?? ""}
                className={inputClass}
              />
            </label>

            <label>
              <span className="text-sm text-ink-soft">Toplam Kullanım Hakkı</span>
              <input
                name="usageLimit"
                type="number"
                min="1"
                defaultValue={editing?.usageLimit ?? ""}
                className={inputClass}
              />
            </label>

            <label>
              <span className="text-sm text-ink-soft">Kişi Başı Hak</span>
              <input
                name="perUserLimit"
                type="number"
                min="1"
                defaultValue={editing?.perUserLimit ?? ""}
                className={inputClass}
              />
            </label>

            <label>
              <span className="text-sm text-ink-soft">Başlangıç</span>
              <input
                name="startsAt"
                type="date"
                defaultValue={editing?.startsAt ?? ""}
                className={inputClass}
              />
            </label>

            <label>
              <span className="text-sm text-ink-soft">Bitiş</span>
              <input
                name="endsAt"
                type="date"
                defaultValue={editing?.endsAt ?? ""}
                className={inputClass}
              />
              {errors.endsAt && (
                <span className="mt-1 block text-xs text-danger">
                  {errors.endsAt}
                </span>
              )}
            </label>
          </div>

          <label className="mt-4 flex items-center gap-2 text-sm text-ink-soft">
            <input
              type="checkbox"
              name="isActive"
              defaultChecked={editing?.isActive ?? true}
              className="size-4 accent-brand-dark"
            />
            Kupon aktif
          </label>

          <button
            type="submit"
            disabled={isPending}
            className="mt-5 bg-brand-dark px-6 py-2.5 text-sm text-white hover:bg-brand-deep disabled:opacity-60"
          >
            {isPending ? "Kaydediliyor..." : "Kaydet"}
          </button>
        </form>
      )}

      <div className="mt-6 overflow-x-auto border border-border">
        <table className="w-full min-w-[42rem] text-sm">
          <thead className="bg-shell text-left text-xs text-ink-muted">
            <tr>
              <th className="px-4 py-3 font-medium">Kod</th>
              <th className="px-4 py-3 font-medium">İndirim</th>
              <th className="px-4 py-3 font-medium">Koşul</th>
              <th className="px-4 py-3 font-medium">Kullanım</th>
              <th className="px-4 py-3 font-medium">Durum</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-border bg-cream">
            {coupons.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-ink-muted">
                  Henüz kupon oluşturulmadı.
                </td>
              </tr>
            ) : (
              coupons.map((coupon) => (
                <tr key={coupon.id}>
                  <td className="px-4 py-3 font-mono text-xs text-ink">
                    {coupon.code}
                  </td>
                  <td className="px-4 py-3 text-ink">
                    {coupon.type === "PERCENTAGE"
                      ? `%${coupon.value}`
                      : formatPrice(coupon.value)}
                  </td>
                  <td className="px-4 py-3 text-xs text-ink-soft">
                    {coupon.minOrderAmount
                      ? `Min ${formatPrice(coupon.minOrderAmount)}`
                      : "—"}
                  </td>
                  <td className="px-4 py-3 text-xs text-ink-soft">
                    {coupon.usedCount}
                    {coupon.usageLimit ? ` / ${coupon.usageLimit}` : ""}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={cn(
                        "border px-2 py-0.5 text-[0.625rem]",
                        coupon.isActive
                          ? "border-success/30 bg-success/10 text-success"
                          : "border-border bg-shell text-ink-muted",
                      )}
                    >
                      {coupon.isActive ? "Aktif" : "Durduruldu"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          setEditing(coupon);
                          setShowForm(true);
                        }}
                        className="p-1.5 text-ink-muted hover:text-ink"
                        aria-label="Düzenle"
                      >
                        <Pencil className="size-4" />
                      </button>
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() =>
                          startTransition(async () => {
                            const result = await toggleCoupon(
                              coupon.id,
                              !coupon.isActive,
                            );
                            setFeedback({
                              ok: result.ok,
                              message: result.message ?? "",
                            });
                            router.refresh();
                          })
                        }
                        className="p-1.5 text-ink-muted hover:text-ink"
                        aria-label={coupon.isActive ? "Durdur" : "Aktifleştir"}
                      >
                        <Power className="size-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
