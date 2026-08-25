import "server-only";

import { LocalStorageProvider } from "@/lib/storage/local";
import type { StorageProvider } from "@/lib/storage/types";

export * from "@/lib/storage/types";

let provider: StorageProvider | null = null;

/**
 * Aktif depolama sağlayıcısı.
 *
 * Cloudinary/S3'e geçerken yalnızca burası değişir; yeni adaptör
 * StorageProvider arayüzünü uygulamalı.
 */
export function getStorageProvider(): StorageProvider {
  provider ??= new LocalStorageProvider();
  return provider;
}
