"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { MapPin, Pencil, Plus, Trash2, X } from "lucide-react";

import { deleteAddress, saveAddress } from "@/app/actions/account";
import { TURKISH_CITIES } from "@/lib/turkey";
import { cn } from "@/lib/utils";

export type AddressRow = {
  id: string;
  title: string;
  fullName: string;
  phone: string;
  city: string;
  district: string;
  neighborhood: string | null;
  addressLine: string;
  postalCode: string | null;
  isDefault: boolean;
};

const inputClass =
  "mt-1 w-full border border-border bg-cream px-3 py-2 text-sm outline-none focus:border-ink";

export function AddressManager({ addresses }: { addresses: AddressRow[] }) {
  const router = useRouter();
  const [editing, setEditing] = useState<AddressRow | null>(null);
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
      const result = await saveAddress(formData, editing?.id);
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
          className="flex items-center gap-1.5 border border-ink px-5 py-2.5 text-sm text-ink transition-colors hover:bg-ink hover:text-cream"
        >
          <Plus className="size-4" />
          Yeni Adres Ekle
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
              {editing ? "Adresi Düzenle" : "Yeni Adres"}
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

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label>
              <span className="text-sm text-ink-soft">Adres Başlığı *</span>
              <input
                name="title"
                defaultValue={editing?.title ?? ""}
                placeholder="Ev, İş"
                required
                className={inputClass}
              />
              {errors.title && (
                <span className="mt-1 block text-xs text-danger">{errors.title}</span>
              )}
            </label>

            <label>
              <span className="text-sm text-ink-soft">Ad Soyad *</span>
              <input
                name="fullName"
                defaultValue={editing?.fullName ?? ""}
                required
                className={inputClass}
              />
              {errors.fullName && (
                <span className="mt-1 block text-xs text-danger">
                  {errors.fullName}
                </span>
              )}
            </label>

            <label>
              <span className="text-sm text-ink-soft">Telefon *</span>
              <input
                name="phone"
                type="tel"
                defaultValue={editing?.phone ?? ""}
                placeholder="0532 123 45 67"
                required
                className={inputClass}
              />
              {errors.phone && (
                <span className="mt-1 block text-xs text-danger">{errors.phone}</span>
              )}
            </label>

            <label>
              <span className="text-sm text-ink-soft">İl *</span>
              <select
                name="city"
                defaultValue={editing?.city ?? ""}
                required
                className={inputClass}
              >
                <option value="" disabled>
                  İl seçin
                </option>
                {TURKISH_CITIES.map((city) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
              </select>
              {errors.city && (
                <span className="mt-1 block text-xs text-danger">{errors.city}</span>
              )}
            </label>

            <label>
              <span className="text-sm text-ink-soft">İlçe *</span>
              <input
                name="district"
                defaultValue={editing?.district ?? ""}
                required
                className={inputClass}
              />
              {errors.district && (
                <span className="mt-1 block text-xs text-danger">
                  {errors.district}
                </span>
              )}
            </label>

            <label>
              <span className="text-sm text-ink-soft">Mahalle</span>
              <input
                name="neighborhood"
                defaultValue={editing?.neighborhood ?? ""}
                className={inputClass}
              />
            </label>

            <label className="sm:col-span-2">
              <span className="text-sm text-ink-soft">Açık Adres *</span>
              <textarea
                name="addressLine"
                rows={2}
                defaultValue={editing?.addressLine ?? ""}
                required
                className={inputClass}
              />
              {errors.addressLine && (
                <span className="mt-1 block text-xs text-danger">
                  {errors.addressLine}
                </span>
              )}
            </label>

            <label>
              <span className="text-sm text-ink-soft">Posta Kodu</span>
              <input
                name="postalCode"
                defaultValue={editing?.postalCode ?? ""}
                className={inputClass}
              />
              {errors.postalCode && (
                <span className="mt-1 block text-xs text-danger">
                  {errors.postalCode}
                </span>
              )}
            </label>
          </div>

          <label className="mt-4 flex items-center gap-2 text-sm text-ink-soft">
            <input
              type="checkbox"
              name="isDefault"
              defaultChecked={editing?.isDefault ?? addresses.length === 0}
              className="size-4 accent-brand-dark"
            />
            Varsayılan adresim olsun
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

      {addresses.length === 0 && !showForm ? (
        <div className="mt-6 border border-border bg-shell px-5 py-12 text-center">
          <MapPin className="mx-auto size-8 text-ink-muted" strokeWidth={1.25} />
          <p className="mt-3 text-sm text-ink-soft">
            Kayıtlı adresiniz yok. Adres eklerseniz ödeme adımı daha hızlı olur.
          </p>
        </div>
      ) : (
        <ul className="mt-6 grid gap-4 sm:grid-cols-2">
          {addresses.map((address) => (
            <li
              key={address.id}
              className="border border-border bg-shell p-5 text-sm"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-medium text-ink">{address.title}</p>
                  {address.isDefault && (
                    <span className="mt-1 inline-block border border-brand/40 bg-brand/10 px-2 py-0.5 text-[0.625rem] text-brand-dark">
                      Varsayılan
                    </span>
                  )}
                </div>
                <div className="flex gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      setEditing(address);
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
                        const result = await deleteAddress(address.id);
                        setFeedback({
                          ok: result.ok,
                          message: result.message ?? "",
                        });
                        if (result.ok) router.refresh();
                      })
                    }
                    className="p-1.5 text-ink-muted hover:text-danger"
                    aria-label="Sil"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
              </div>

              <address className="mt-3 not-italic leading-relaxed text-ink-soft">
                {address.fullName}
                <br />
                {address.addressLine}
                <br />
                {address.neighborhood && `${address.neighborhood}, `}
                {address.district} / {address.city}
                <br />
                {address.phone}
              </address>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
