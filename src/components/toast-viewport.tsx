"use client";

import { AlertCircle, Check, X } from "lucide-react";

import { useToastStore } from "@/lib/toast-store";
import { cn } from "@/lib/utils";

export function ToastViewport() {
  const toasts = useToastStore((state) => state.toasts);
  const dismiss = useToastStore((state) => state.dismiss);

  if (toasts.length === 0) return null;

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-[100] flex flex-col items-center gap-2 px-4 sm:inset-x-auto sm:right-4 sm:items-end">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          role="status"
          className={cn(
            "pointer-events-auto flex items-center gap-2.5 border bg-cream px-4 py-3 text-sm text-ink shadow-lg",
            toast.type === "success" ? "border-success/40" : "border-danger/40",
          )}
        >
          {toast.type === "success" ? (
            <Check className="size-4 shrink-0 text-success" strokeWidth={1.5} />
          ) : (
            <AlertCircle className="size-4 shrink-0 text-danger" strokeWidth={1.5} />
          )}
          <span>{toast.message}</span>
          <button
            type="button"
            onClick={() => dismiss(toast.id)}
            aria-label="Bildirimi kapat"
            className="ml-1 text-ink-muted hover:text-ink"
          >
            <X className="size-3.5" strokeWidth={1.5} />
          </button>
        </div>
      ))}
    </div>
  );
}
