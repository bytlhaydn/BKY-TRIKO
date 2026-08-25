"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import Link from "next/link";
import { Loader2 } from "lucide-react";

import {
  loginAction,
  registerAction,
  type AuthFormState,
} from "@/app/actions/auth";
import { cn } from "@/lib/utils";

const initialState: AuthFormState = {};

function Field({
  label,
  name,
  type = "text",
  autoComplete,
  required,
  error,
  hint,
}: {
  label: string;
  name: string;
  type?: string;
  autoComplete?: string;
  required?: boolean;
  error?: string;
  hint?: string;
}) {
  const id = `field-${name}`;
  return (
    <div>
      <label htmlFor={id} className="block text-sm text-ink-soft">
        {label}
        {required && <span className="text-accent"> *</span>}
      </label>
      <input
        id={id}
        name={name}
        type={type}
        required={required}
        autoComplete={autoComplete}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
        className={cn(
          "mt-1.5 w-full border bg-cream px-3.5 py-2.5 text-sm text-ink outline-none transition-colors",
          error ? "border-danger" : "border-border focus:border-ink",
        )}
      />
      {error ? (
        <p id={`${id}-error`} className="mt-1.5 text-xs text-danger">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="mt-1.5 text-xs text-ink-muted">
          {hint}
        </p>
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

function FormError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p role="alert" className="border border-danger/40 bg-danger/5 px-4 py-3 text-sm text-danger">
      {message}
    </p>
  );
}

export function LoginForm({
  devam,
  hideRegisterLink = false,
}: {
  devam: string;
  /** Yönetim girişinde müşteri üyeliğine yönlendiren linkler anlamsız. */
  hideRegisterLink?: boolean;
}) {
  const [state, formAction] = useActionState(loginAction, initialState);

  return (
    <form action={formAction} className="space-y-5">
      <input type="hidden" name="devam" value={devam} />

      <FormError message={state.error} />

      <Field
        label="E-posta"
        name="email"
        type="email"
        autoComplete="email"
        required
        error={state.fieldErrors?.email}
      />
      <div>
        <Field
          label="Şifre"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          error={state.fieldErrors?.password}
        />
        <p className="mt-1.5 text-right">
          <Link
            href="/sifremi-unuttum"
            className="text-xs text-ink-muted underline underline-offset-4 hover:text-ink"
          >
            Şifremi unuttum
          </Link>
        </p>
      </div>

      <SubmitButton label="Giriş Yap" />

      {!hideRegisterLink && (
        <p className="text-center text-sm text-ink-soft">
          Hesabınız yok mu?{" "}
          <Link href="/kayit" className="text-ink underline underline-offset-4">
            Üye olun
          </Link>
        </p>
      )}
    </form>
  );
}

export function RegisterForm({ devam }: { devam: string }) {
  const [state, formAction] = useActionState(registerAction, initialState);

  return (
    <form action={formAction} className="space-y-5">
      <input type="hidden" name="devam" value={devam} />

      <FormError message={state.error} />

      <Field
        label="Ad Soyad"
        name="name"
        autoComplete="name"
        required
        error={state.fieldErrors?.name}
      />
      <Field
        label="E-posta"
        name="email"
        type="email"
        autoComplete="email"
        required
        error={state.fieldErrors?.email}
      />
      <Field
        label="Cep Telefonu"
        name="phone"
        type="tel"
        autoComplete="tel"
        error={state.fieldErrors?.phone}
        hint="Kargo bilgilendirmesi için kullanılır. Zorunlu değildir."
      />
      <Field
        label="Şifre"
        name="password"
        type="password"
        autoComplete="new-password"
        required
        error={state.fieldErrors?.password}
        hint="En az 8 karakter, bir harf ve bir rakam içermeli."
      />
      <Field
        label="Şifre (Tekrar)"
        name="passwordConfirm"
        type="password"
        autoComplete="new-password"
        required
        error={state.fieldErrors?.passwordConfirm}
      />

      <SubmitButton label="Üye Ol" />

      <p className="text-center text-sm text-ink-soft">
        Zaten üye misiniz?{" "}
        <Link href="/giris" className="text-ink underline underline-offset-4">
          Giriş yapın
        </Link>
      </p>
    </form>
  );
}
