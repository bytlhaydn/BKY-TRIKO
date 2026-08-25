"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import Link from "next/link";
import { CheckCircle2, Loader2 } from "lucide-react";

import {
  requestPasswordReset,
  resetPassword,
  type ResetFormState,
} from "@/app/actions/password-reset";
import { cn } from "@/lib/utils";

const initialState: ResetFormState = {};

function Field({
  label,
  name,
  type = "text",
  autoComplete,
  error,
  hint,
}: {
  label: string;
  name: string;
  type?: string;
  autoComplete?: string;
  error?: string;
  hint?: string;
}) {
  const id = `pr-${name}`;
  return (
    <div>
      <label htmlFor={id} className="block text-sm text-ink-soft">
        {label}
      </label>
      <input
        id={id}
        name={name}
        type={type}
        required
        autoComplete={autoComplete}
        aria-invalid={error ? true : undefined}
        className={cn(
          "mt-1.5 w-full border bg-cream px-3.5 py-2.5 text-sm text-ink outline-none transition-colors",
          error ? "border-danger" : "border-border focus:border-ink",
        )}
      />
      {error ? (
        <p className="mt-1.5 text-xs text-danger">{error}</p>
      ) : hint ? (
        <p className="mt-1.5 text-xs text-ink-muted">{hint}</p>
      ) : null}
    </div>
  );
}

function SubmitButton({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="flex w-full items-center justify-center gap-2 bg-brand-dark px-6 py-3.5 text-sm tracking-wide text-white transition-colors hover:bg-brand-deep disabled:opacity-70"
    >
      {pending && <Loader2 className="size-4 animate-spin" />}
      {pending ? "Lütfen bekleyin..." : label}
    </button>
  );
}

export function ForgotPasswordForm() {
  const [state, formAction] = useActionState(requestPasswordReset, initialState);

  if (state.success) {
    return (
      <div className="border border-success/40 bg-success/5 p-6 text-center">
        <CheckCircle2 className="mx-auto size-8 text-success" strokeWidth={1.25} />
        <p className="mt-3 text-sm leading-relaxed text-ink-soft">
          {state.success}
        </p>
        <Link
          href="/giris"
          className="mt-5 inline-block text-sm text-ink underline underline-offset-4"
        >
          Giriş sayfasına dön
        </Link>
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-5">
      {state.error && (
        <p
          role="alert"
          className="border border-danger/40 bg-danger/5 px-4 py-3 text-sm text-danger"
        >
          {state.error}
        </p>
      )}

      <Field
        label="E-posta"
        name="email"
        type="email"
        autoComplete="email"
        error={state.fieldErrors?.email}
      />

      <SubmitButton label="Sıfırlama Bağlantısı Gönder" />

      <p className="text-center text-sm text-ink-soft">
        <Link href="/giris" className="text-ink underline underline-offset-4">
          Giriş sayfasına dön
        </Link>
      </p>
    </form>
  );
}

export function ResetPasswordForm({ token }: { token: string }) {
  const [state, formAction] = useActionState(resetPassword, initialState);

  return (
    <form action={formAction} className="space-y-5">
      <input type="hidden" name="token" value={token} />

      {state.error && (
        <div
          role="alert"
          className="border border-danger/40 bg-danger/5 px-4 py-3 text-sm text-danger"
        >
          <p>{state.error}</p>
          <Link
            href="/sifremi-unuttum"
            className="mt-2 inline-block underline underline-offset-4"
          >
            Yeni bağlantı iste
          </Link>
        </div>
      )}

      <Field
        label="Yeni Şifre"
        name="password"
        type="password"
        autoComplete="new-password"
        error={state.fieldErrors?.password}
        hint="En az 8 karakter, bir harf ve bir rakam içermeli."
      />
      <Field
        label="Yeni Şifre (Tekrar)"
        name="passwordConfirm"
        type="password"
        autoComplete="new-password"
        error={state.fieldErrors?.passwordConfirm}
      />

      <SubmitButton label="Şifremi Güncelle" />
    </form>
  );
}
