"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { Loader2 } from "lucide-react";

import { trackOrder, type TrackingState } from "@/app/actions/order-tracking";

const initialState: TrackingState = {};

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="flex w-full items-center justify-center gap-2 bg-brand-dark px-6 py-3.5 text-sm tracking-wide text-white transition-colors hover:bg-brand-deep disabled:opacity-70"
    >
      {pending && <Loader2 className="size-4 animate-spin" />}
      {pending ? "Sorgulanıyor..." : "Siparişi Sorgula"}
    </button>
  );
}

export function OrderTrackingForm() {
  const [state, formAction] = useActionState(trackOrder, initialState);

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

      <label className="block">
        <span className="text-sm text-ink-soft">Sipariş Numarası</span>
        <input
          name="orderNumber"
          required
          placeholder="BKY-20260824-A7F3K"
          className="mt-1.5 w-full border border-border bg-cream px-3.5 py-2.5 text-sm uppercase outline-none focus:border-ink"
        />
      </label>

      <label className="block">
        <span className="text-sm text-ink-soft">E-posta Adresi</span>
        <input
          name="email"
          type="email"
          required
          className="mt-1.5 w-full border border-border bg-cream px-3.5 py-2.5 text-sm outline-none focus:border-ink"
        />
      </label>

      <SubmitButton />
    </form>
  );
}
