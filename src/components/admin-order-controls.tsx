"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

import {
  refundOrder,
  saveAdminNote,
  saveTrackingInfo,
  updateOrderStatus,
} from "@/app/actions/admin-orders";
import { ORDER_STATUS_LABELS } from "@/lib/order-status";
import { cn } from "@/lib/utils";

const STATUSES = [
  "PENDING",
  "PAID",
  "PREPARING",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
  "REFUNDED",
];

const CARRIERS = [
  { value: "aras", label: "Aras Kargo" },
  { value: "yurtici", label: "Yurtiçi Kargo" },
  { value: "mng", label: "MNG Kargo" },
  { value: "ptt", label: "PTT Kargo" },
  { value: "manual", label: "Diğer" },
];

type Feedback = { ok: boolean; message: string } | null;

function Notice({ feedback }: { feedback: Feedback }) {
  if (!feedback) return null;
  return (
    <p
      role="status"
      className={cn(
        "mt-2 text-xs",
        feedback.ok ? "text-success" : "text-danger",
      )}
    >
      {feedback.message}
    </p>
  );
}

export function AdminOrderControls({
  orderId,
  currentStatus,
  currentCarrier,
  currentTracking,
  currentNote,
  canRefund,
}: {
  orderId: string;
  currentStatus: string;
  currentCarrier: string | null;
  currentTracking: string | null;
  currentNote: string | null;
  canRefund: boolean;
}) {
  const router = useRouter();

  const [status, setStatus] = useState(currentStatus);
  const [statusFeedback, setStatusFeedback] = useState<Feedback>(null);
  const [statusPending, startStatus] = useTransition();

  const [carrier, setCarrier] = useState(currentCarrier ?? "aras");
  const [tracking, setTracking] = useState(currentTracking ?? "");
  const [trackingFeedback, setTrackingFeedback] = useState<Feedback>(null);
  const [trackingPending, startTracking] = useTransition();

  const [note, setNote] = useState(currentNote ?? "");
  const [noteFeedback, setNoteFeedback] = useState<Feedback>(null);
  const [notePending, startNote] = useTransition();

  const [refundFeedback, setRefundFeedback] = useState<Feedback>(null);
  const [refundPending, startRefund] = useTransition();
  const [refundConfirm, setRefundConfirm] = useState(false);

  return (
    <div className="space-y-6">
      {/* Durum */}
      <section className="border border-border bg-shell p-5">
        <h3 className="text-sm font-medium text-ink">Sipariş Durumu</h3>
        <div className="mt-3 flex gap-2">
          <select
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            className="flex-1 border border-border bg-cream px-3 py-2 text-sm"
          >
            {STATUSES.map((value) => (
              <option key={value} value={value}>
                {ORDER_STATUS_LABELS[value] ?? value}
              </option>
            ))}
          </select>
          <button
            type="button"
            disabled={statusPending || status === currentStatus}
            onClick={() =>
              startStatus(async () => {
                const result = await updateOrderStatus(orderId, status);
                setStatusFeedback({
                  ok: result.ok,
                  message: result.message ?? "",
                });
                if (result.ok) router.refresh();
              })
            }
            className="bg-brand-dark px-4 py-2 text-sm text-white transition-colors hover:bg-brand-deep disabled:opacity-50"
          >
            {statusPending ? <Loader2 className="size-4 animate-spin" /> : "Kaydet"}
          </button>
        </div>
        <Notice feedback={statusFeedback} />
        {status === "CANCELLED" && currentStatus !== "CANCELLED" && (
          <p className="mt-2 text-xs text-warning">
            İptal edildiğinde ürünler stoğa geri eklenir.
          </p>
        )}
      </section>

      {/* Kargo */}
      <section className="border border-border bg-shell p-5">
        <h3 className="text-sm font-medium text-ink">Kargo Bilgisi</h3>
        <div className="mt-3 space-y-2">
          <select
            value={carrier}
            onChange={(event) => setCarrier(event.target.value)}
            className="w-full border border-border bg-cream px-3 py-2 text-sm"
          >
            {CARRIERS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <input
            value={tracking}
            onChange={(event) => setTracking(event.target.value)}
            placeholder="Takip numarası"
            className="w-full border border-border bg-cream px-3 py-2 text-sm"
          />
          <button
            type="button"
            disabled={trackingPending}
            onClick={() =>
              startTracking(async () => {
                const result = await saveTrackingInfo(orderId, carrier, tracking);
                setTrackingFeedback({
                  ok: result.ok,
                  message: result.message ?? "",
                });
                if (result.ok) router.refresh();
              })
            }
            className="w-full border border-ink px-4 py-2 text-sm text-ink transition-colors hover:bg-ink hover:text-cream disabled:opacity-50"
          >
            {trackingPending ? "Kaydediliyor..." : "Kargo Bilgisini Kaydet"}
          </button>
        </div>
        <Notice feedback={trackingFeedback} />
      </section>

      {/* Yönetici notu */}
      <section className="border border-border bg-shell p-5">
        <h3 className="text-sm font-medium text-ink">Yönetici Notu</h3>
        <textarea
          value={note}
          onChange={(event) => setNote(event.target.value)}
          rows={3}
          className="mt-3 w-full border border-border bg-cream px-3 py-2 text-sm"
          placeholder="Yalnızca yönetim panelinde görünür"
        />
        <button
          type="button"
          disabled={notePending}
          onClick={() =>
            startNote(async () => {
              const result = await saveAdminNote(orderId, note);
              setNoteFeedback({ ok: result.ok, message: result.message ?? "" });
              if (result.ok) router.refresh();
            })
          }
          className="mt-2 w-full border border-ink px-4 py-2 text-sm text-ink transition-colors hover:bg-ink hover:text-cream disabled:opacity-50"
        >
          {notePending ? "Kaydediliyor..." : "Notu Kaydet"}
        </button>
        <Notice feedback={noteFeedback} />
      </section>

      {/* İade */}
      {canRefund && (
        <section className="border border-danger/30 bg-danger/5 p-5">
          <h3 className="text-sm font-medium text-danger">İade</h3>
          <p className="mt-2 text-xs leading-relaxed text-ink-soft">
            Tutar müşterinin kartına iade edilir ve ürünler stoğa geri eklenir.
            Bu işlem geri alınamaz.
          </p>

          {refundConfirm ? (
            <div className="mt-3 flex gap-2">
              <button
                type="button"
                disabled={refundPending}
                onClick={() =>
                  startRefund(async () => {
                    const result = await refundOrder(orderId);
                    setRefundFeedback({
                      ok: result.ok,
                      message: result.message ?? "",
                    });
                    setRefundConfirm(false);
                    if (result.ok) router.refresh();
                  })
                }
                className="flex-1 bg-danger px-4 py-2 text-sm text-white disabled:opacity-50"
              >
                {refundPending ? "İade ediliyor..." : "Evet, iade et"}
              </button>
              <button
                type="button"
                onClick={() => setRefundConfirm(false)}
                className="border border-border px-4 py-2 text-sm text-ink-soft"
              >
                Vazgeç
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setRefundConfirm(true)}
              className="mt-3 w-full border border-danger px-4 py-2 text-sm text-danger transition-colors hover:bg-danger hover:text-white"
            >
              Siparişi İade Et
            </button>
          )}
          <Notice feedback={refundFeedback} />
        </section>
      )}
    </div>
  );
}
