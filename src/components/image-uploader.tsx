"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { Loader2, Plus, X } from "lucide-react";

import { cn } from "@/lib/utils";

/**
 * Görsel yükleme alanı. Hem ürün (çoklu) hem kategori (tekli) formlarında
 * kullanılır.
 *
 * Dosyayı /api/yukle ucuna gönderir; tür, boyut ve içerik doğrulaması
 * sunucuda yapılır (bkz. lib/storage/types.ts).
 */
export function ImageUploader({
  value,
  onChange,
  multiple = true,
  label = "Görseller",
  hint,
}: {
  value: string[];
  onChange: (urls: string[]) => void;
  multiple?: boolean;
  label?: string;
  hint?: string;
}) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [manualUrl, setManualUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /** Tekli modda yeni görsel eskisinin yerine geçer. */
  function commit(urls: string[]) {
    onChange(multiple ? urls : urls.slice(-1));
  }

  async function uploadFiles(files: FileList | null) {
    if (!files || files.length === 0) return;

    setError(null);
    setUploading(true);

    const uploaded: string[] = [];

    try {
      for (const file of Array.from(files)) {
        const body = new FormData();
        body.append("file", file);

        const response = await fetch("/api/yukle", { method: "POST", body });
        const data = (await response.json()) as { url?: string; error?: string };

        if (!response.ok || !data.url) {
          setError(data.error ?? "Görsel yüklenemedi.");
          break;
        }

        uploaded.push(data.url);
        if (!multiple) break;
      }

      if (uploaded.length > 0) commit([...value, ...uploaded]);
    } catch {
      setError("Görsel yüklenirken bağlantı hatası oluştu.");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  function addManualUrl() {
    const url = manualUrl.trim();
    if (!url) return;
    commit([...value, url]);
    setManualUrl("");
  }

  return (
    <div>
      <p className="text-sm text-ink-soft">{label}</p>
      {hint && <p className="mt-1 text-xs text-ink-muted">{hint}</p>}

      <div className="mt-3">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif"
          multiple={multiple}
          disabled={uploading}
          onChange={(event) => uploadFiles(event.target.files)}
          className="block w-full text-sm text-ink-soft file:mr-3 file:cursor-pointer file:border file:border-ink file:bg-cream file:px-4 file:py-2 file:text-sm file:text-ink hover:file:bg-ink hover:file:text-cream disabled:opacity-60"
        />
        <p className="mt-1.5 text-xs text-ink-muted">
          JPG, PNG, WEBP veya AVIF · en fazla 5 MB
        </p>

        {uploading && (
          <p className="mt-2 flex items-center gap-1.5 text-xs text-ink-soft">
            <Loader2 className="size-3.5 animate-spin" />
            Yükleniyor...
          </p>
        )}
        {error && <p className="mt-2 text-xs text-danger">{error}</p>}
      </div>

      <div className="mt-4 flex items-center gap-3">
        <span className="h-px flex-1 bg-border" />
        <span className="text-xs text-ink-muted">veya adres yapıştır</span>
        <span className="h-px flex-1 bg-border" />
      </div>

      <div className="mt-3 flex gap-2">
        <input
          value={manualUrl}
          onChange={(event) => setManualUrl(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              addManualUrl();
            }
          }}
          placeholder="https://... veya /uploads/gorsel.jpg"
          className="min-w-0 flex-1 border border-border bg-cream px-3 py-2 text-sm outline-none focus:border-ink"
        />
        <button
          type="button"
          onClick={addManualUrl}
          className="flex items-center gap-1.5 border border-ink px-4 py-2 text-sm text-ink hover:bg-ink hover:text-cream"
        >
          <Plus className="size-3.5" />
          Ekle
        </button>
      </div>

      {value.length > 0 && (
        <ul className="mt-4 flex flex-wrap gap-3">
          {value.map((url, index) => (
            <li key={`${url}-${index}`} className="relative">
              <div
                className={cn(
                  "relative size-24 overflow-hidden border bg-cream",
                  index === 0 && multiple ? "border-ink" : "border-border",
                )}
              >
                <Image
                  src={url}
                  alt=""
                  fill
                  sizes="96px"
                  className="object-cover"
                  unoptimized
                />
              </div>

              {index === 0 && multiple && (
                <span className="mt-1 block text-center text-[0.625rem] text-ink-muted">
                  kapak
                </span>
              )}

              <button
                type="button"
                onClick={() => commit(value.filter((_, i) => i !== index))}
                className="absolute -right-2 -top-2 rounded-full bg-danger p-1 text-white"
                aria-label="Görseli kaldır"
              >
                <X className="size-3" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
