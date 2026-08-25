"use client";

import { useActionState, useState, useTransition } from "react";
import { useFormStatus } from "react-dom";
import Image from "next/image";
import { Loader2, Lock, Tag } from "lucide-react";

import {
  createOrderAndStartPayment,
  previewCoupon,
  type CheckoutState,
} from "@/app/actions/checkout";
import { TURKISH_CITIES } from "@/lib/turkey";
import { formatPrice } from "@/lib/money";
import { cn } from "@/lib/utils";

export type CheckoutLine = {
  id: string;
  name: string;
  size: string;
  color: string;
  imageUrl: string | null;
  quantity: number;
  lineTotal: number;
};

const initialState: CheckoutState = {};

function Input({
  label,
  name,
  type = "text",
  required,
  error,
  defaultValue,
  placeholder,
  className,
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
  error?: string;
  defaultValue?: string;
  placeholder?: string;
  className?: string;
}) {
  const id = `co-${name}`;
  return (
    <div className={className}>
      <label htmlFor={id} className="block text-sm text-ink-soft">
        {label}
        {required && <span className="text-accent"> *</span>}
      </label>
      <input
        id={id}
        name={name}
        type={type}
        required={required}
        defaultValue={defaultValue}
        placeholder={placeholder}
        aria-invalid={error ? true : undefined}
        className={cn(
          "mt-1.5 w-full border bg-cream px-3.5 py-2.5 text-sm text-ink outline-none transition-colors",
          error ? "border-danger" : "border-border focus:border-ink",
        )}
      />
      {error && <p className="mt-1.5 text-xs text-danger">{error}</p>}
    </div>
  );
}

function CitySelect({
  label,
  name,
  error,
  defaultValue,
}: {
  label: string;
  name: string;
  error?: string;
  defaultValue?: string;
}) {
  const id = `co-${name}`;
  return (
    <div>
      <label htmlFor={id} className="block text-sm text-ink-soft">
        {label}
        <span className="text-accent"> *</span>
      </label>
      <select
        id={id}
        name={name}
        required
        defaultValue={defaultValue ?? ""}
        className={cn(
          "mt-1.5 w-full border bg-cream px-3.5 py-2.5 text-sm text-ink outline-none transition-colors",
          error ? "border-danger" : "border-border focus:border-ink",
        )}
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
      {error && <p className="mt-1.5 text-xs text-danger">{error}</p>}
    </div>
  );
}

function PayButton({ total }: { total: number }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="mt-6 flex w-full items-center justify-center gap-2 bg-brand-dark px-6 py-4 text-sm tracking-wide text-white transition-colors hover:bg-brand-deep disabled:opacity-70"
    >
      {pending ? (
        <>
          <Loader2 className="size-4 animate-spin" />
          Ödeme sayfasına yönlendiriliyorsunuz...
        </>
      ) : (
        <>
          <Lock className="size-4" strokeWidth={1.5} />
          {formatPrice(total)} Öde
        </>
      )}
    </button>
  );
}

export function CheckoutForm({
  lines,
  subtotal,
  shippingCost,
  freeShippingThreshold,
  defaults,
}: {
  lines: CheckoutLine[];
  subtotal: number;
  shippingCost: number;
  freeShippingThreshold: number;
  defaults: { email: string; name: string; phone: string };
}) {
  const [state, formAction] = useActionState(
    createOrderAndStartPayment,
    initialState,
  );

  const [invoiceType, setInvoiceType] = useState<"INDIVIDUAL" | "CORPORATE">(
    "INDIVIDUAL",
  );
  const [billingSame, setBillingSame] = useState(true);

  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<{
    code: string;
    discount: number;
  } | null>(null);
  const [couponMessage, setCouponMessage] = useState<string | null>(null);
  const [couponPending, startCouponCheck] = useTransition();

  const discount = appliedCoupon?.discount ?? 0;
  const discountedSubtotal = Math.max(0, subtotal - discount);
  // Kargo, indirimli tutara göre yeniden değerlendirilir.
  const effectiveShipping =
    discountedSubtotal >= freeShippingThreshold ? 0 : shippingCost;
  const total = discountedSubtotal + effectiveShipping;

  function applyCoupon() {
    const code = couponInput.trim();
    if (!code) return;

    startCouponCheck(async () => {
      const result = await previewCoupon(code);
      if (result.ok && result.discount !== undefined) {
        setAppliedCoupon({ code: code.toUpperCase(), discount: result.discount });
        setCouponMessage(null);
      } else {
        setAppliedCoupon(null);
        setCouponMessage(result.message ?? "Kupon uygulanamadı.");
      }
    });
  }

  const fieldErrors = state.fieldErrors ?? {};

  return (
    <form action={formAction} className="grid gap-10 lg:grid-cols-[1fr_24rem]">
      <div className="space-y-10">
        {state.error && (
          <p
            role="alert"
            className="border border-danger/40 bg-danger/5 px-4 py-3 text-sm text-danger"
          >
            {state.error}
          </p>
        )}

        {/* --- İletişim --- */}
        <section>
          <h2 className="font-display text-xl text-ink">İletişim Bilgileri</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <Input
              label="E-posta"
              name="email"
              type="email"
              required
              defaultValue={defaults.email}
              error={fieldErrors.email}
            />
            <Input
              label="Cep Telefonu"
              name="phone"
              type="tel"
              required
              placeholder="0532 123 45 67"
              defaultValue={defaults.phone}
              error={fieldErrors.phone}
            />
          </div>
        </section>

        {/* --- Teslimat --- */}
        <section>
          <h2 className="font-display text-xl text-ink">Teslimat Adresi</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <Input
              label="Ad Soyad"
              name="shippingFullName"
              required
              defaultValue={defaults.name}
              error={fieldErrors.shippingFullName}
              className="sm:col-span-2"
            />
            <CitySelect
              label="İl"
              name="shippingCity"
              error={fieldErrors.shippingCity}
            />
            <Input
              label="İlçe"
              name="shippingDistrict"
              required
              error={fieldErrors.shippingDistrict}
            />
            <Input
              label="Açık Adres"
              name="shippingAddress"
              required
              placeholder="Mahalle, sokak, bina ve daire no"
              error={fieldErrors.shippingAddress}
              className="sm:col-span-2"
            />
            <Input
              label="Posta Kodu"
              name="shippingPostalCode"
              error={fieldErrors.shippingPostalCode}
            />
          </div>
        </section>

        {/* --- Fatura --- */}
        <section>
          <h2 className="font-display text-xl text-ink">Fatura Bilgileri</h2>

          <div className="mt-5 flex gap-2">
            {(
              [
                { value: "INDIVIDUAL", label: "Bireysel" },
                { value: "CORPORATE", label: "Kurumsal" },
              ] as const
            ).map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => setInvoiceType(option.value)}
                aria-pressed={invoiceType === option.value}
                className={cn(
                  "border px-5 py-2.5 text-sm transition",
                  invoiceType === option.value
                    ? "border-ink bg-ink text-cream"
                    : "border-border text-ink hover:border-ink",
                )}
              >
                {option.label}
              </button>
            ))}
          </div>
          <input type="hidden" name="invoiceType" value={invoiceType} />

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {invoiceType === "INDIVIDUAL" ? (
              <Input
                label="TC Kimlik No"
                name="identityNumber"
                placeholder="E-fatura için gereklidir"
                error={fieldErrors.identityNumber}
              />
            ) : (
              <>
                <Input
                  label="Şirket Ünvanı"
                  name="companyName"
                  required
                  error={fieldErrors.companyName}
                  className="sm:col-span-2"
                />
                <Input
                  label="Vergi No"
                  name="taxNumber"
                  required
                  error={fieldErrors.taxNumber}
                />
                <Input
                  label="Vergi Dairesi"
                  name="taxOffice"
                  required
                  error={fieldErrors.taxOffice}
                />
              </>
            )}
          </div>

          <label className="mt-5 flex items-center gap-2.5 text-sm text-ink-soft">
            <input
              type="checkbox"
              name="billingSameAsShipping"
              checked={billingSame}
              onChange={(event) => setBillingSame(event.target.checked)}
              className="size-4 accent-brand-dark"
            />
            Fatura adresim teslimat adresimle aynı
          </label>

          {!billingSame && (
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <Input
                label="Fatura Ad Soyad"
                name="billingFullName"
                error={fieldErrors.billingFullName}
                className="sm:col-span-2"
              />
              <CitySelect
                label="Fatura İli"
                name="billingCity"
                error={fieldErrors.billingCity}
              />
              <Input
                label="Fatura İlçesi"
                name="billingDistrict"
                error={fieldErrors.billingDistrict}
              />
              <Input
                label="Fatura Adresi"
                name="billingAddress"
                error={fieldErrors.billingAddress}
                className="sm:col-span-2"
              />
            </div>
          )}
        </section>

        {/* --- Not --- */}
        <section>
          <label htmlFor="co-note" className="block text-sm text-ink-soft">
            Sipariş Notu (isteğe bağlı)
          </label>
          <textarea
            id="co-note"
            name="customerNote"
            rows={3}
            maxLength={500}
            className="mt-1.5 w-full border border-border bg-cream px-3.5 py-2.5 text-sm text-ink outline-none focus:border-ink"
          />
        </section>
      </div>

      {/* --- Özet --- */}
      <aside className="h-fit border border-border bg-shell p-6 lg:sticky lg:top-28">
        <h2 className="font-display text-lg text-ink">Sipariş Özeti</h2>

        <ul className="mt-5 space-y-4">
          {lines.map((line) => (
            <li key={line.id} className="flex gap-3">
              <div className="relative size-16 shrink-0 overflow-hidden bg-cream">
                {line.imageUrl && (
                  <Image
                    src={line.imageUrl}
                    alt={line.name}
                    fill
                    sizes="64px"
                    className="object-cover"
                  />
                )}
                <span className="absolute -right-1 -top-1 flex size-5 items-center justify-center rounded-full bg-ink text-[0.625rem] text-cream">
                  {line.quantity}
                </span>
              </div>
              <div className="flex-1 text-xs">
                <p className="text-ink">{line.name}</p>
                <p className="mt-0.5 text-ink-muted">
                  {line.color} · {line.size}
                </p>
              </div>
              <span className="text-xs text-ink">{formatPrice(line.lineTotal)}</span>
            </li>
          ))}
        </ul>

        {/* Kupon */}
        <div className="mt-6 border-t border-border pt-5">
          <label htmlFor="co-coupon" className="flex items-center gap-1.5 text-sm text-ink-soft">
            <Tag className="size-3.5" />
            İndirim Kuponu
          </label>
          <div className="mt-2 flex gap-2">
            <input
              id="co-coupon"
              value={couponInput}
              onChange={(event) => setCouponInput(event.target.value)}
              placeholder="Kupon kodu"
              className="min-w-0 flex-1 border border-border bg-cream px-3 py-2 text-sm uppercase outline-none focus:border-ink"
            />
            <button
              type="button"
              onClick={applyCoupon}
              disabled={couponPending}
              className="border border-ink px-4 py-2 text-sm text-ink transition-colors hover:bg-ink hover:text-cream disabled:opacity-60"
            >
              {couponPending ? "..." : "Uygula"}
            </button>
          </div>
          {couponMessage && (
            <p className="mt-2 text-xs text-danger">{couponMessage}</p>
          )}
          {appliedCoupon && (
            <p className="mt-2 text-xs text-success">
              {appliedCoupon.code} uygulandı.
            </p>
          )}
          {/* Sunucuda tekrar doğrulanacak */}
          <input
            type="hidden"
            name="couponCode"
            value={appliedCoupon?.code ?? ""}
          />
          {fieldErrors.couponCode && (
            <p className="mt-2 text-xs text-danger">{fieldErrors.couponCode}</p>
          )}
        </div>

        <dl className="mt-5 space-y-2.5 border-t border-border pt-5 text-sm">
          <div className="flex justify-between">
            <dt className="text-ink-soft">Ara Toplam</dt>
            <dd className="text-ink">{formatPrice(subtotal)}</dd>
          </div>
          {discount > 0 && (
            <div className="flex justify-between">
              <dt className="text-ink-soft">İndirim</dt>
              <dd className="text-success">-{formatPrice(discount)}</dd>
            </div>
          )}
          <div className="flex justify-between">
            <dt className="text-ink-soft">Kargo</dt>
            <dd className="text-ink">
              {effectiveShipping === 0 ? (
                <span className="text-success">Ücretsiz</span>
              ) : (
                formatPrice(effectiveShipping)
              )}
            </dd>
          </div>
        </dl>

        <div className="mt-4 flex justify-between border-t border-border pt-4">
          <span className="text-sm text-ink">Toplam</span>
          <span className="font-display text-xl text-ink">
            {formatPrice(total)}
          </span>
        </div>

        <label className="mt-5 flex items-start gap-2.5 text-xs leading-relaxed text-ink-soft">
          <input
            type="checkbox"
            name="acceptTerms"
            required
            className="mt-0.5 size-4 shrink-0 accent-brand-dark"
          />
          <span>
            <a
              href="/mesafeli-satis-sozlesmesi"
              target="_blank"
              className="underline underline-offset-2"
            >
              Mesafeli satış sözleşmesini
            </a>{" "}
            ve{" "}
            <a
              href="/teslimat-ve-iade"
              target="_blank"
              className="underline underline-offset-2"
            >
              ön bilgilendirme formunu
            </a>{" "}
            okudum, onaylıyorum.
          </span>
        </label>
        {fieldErrors.acceptTerms && (
          <p className="mt-2 text-xs text-danger">{fieldErrors.acceptTerms}</p>
        )}

        <PayButton total={total} />

        <p className="mt-3 text-center text-[0.6875rem] leading-relaxed text-ink-muted">
          Kart bilgileriniz bize iletilmez. Ödeme, 3D Secure korumalı iyzico
          sayfasında tamamlanır.
        </p>
      </aside>
    </form>
  );
}
