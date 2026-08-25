import "server-only";

import crypto from "node:crypto";
import path from "node:path";
import { mkdir, writeFile, unlink } from "node:fs/promises";

import {
  validateImageFile,
  type StorageProvider,
  type UploadResult,
} from "@/lib/storage/types";

/**
 * Dosyaları public/uploads altına yazan depolama.
 *
 * DİKKAT: Vercel gibi dosya sistemi kalıcı olmayan ortamlarda yüklenen
 * görseller sonraki dağıtımda kaybolur. Kendi sunucunuzda barındırıyorsanız
 * sorunsuz çalışır; Vercel'e çıkacaksanız Cloudinary/S3 adaptörüne geçin.
 */

const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads");

export class LocalStorageProvider implements StorageProvider {
  readonly name = "local";

  async upload(file: File): Promise<UploadResult> {
    const validation = await validateImageFile(file);
    if (!validation.ok) return { ok: false, error: validation.error };

    // Dosya adı istemciden hiç alınmıyor: yol geçişi (../) ve üzerine yazma
    // riskini tamamen ortadan kaldırmak için rastgele üretiliyor.
    const key = `${crypto.randomUUID()}.${validation.extension}`;

    try {
      await mkdir(UPLOAD_DIR, { recursive: true });
      const bytes = Buffer.from(await file.arrayBuffer());
      await writeFile(path.join(UPLOAD_DIR, key), bytes);

      return { ok: true, url: `/uploads/${key}`, key };
    } catch (error) {
      console.error("Görsel kaydedilemedi:", error);
      return { ok: false, error: "Görsel kaydedilemedi." };
    }
  }

  async remove(key: string): Promise<boolean> {
    // Yalnızca sade dosya adına izin ver; dizin dışına çıkılmasın.
    if (!/^[a-f0-9-]+\.[a-z0-9]+$/i.test(key)) return false;

    try {
      await unlink(path.join(UPLOAD_DIR, key));
      return true;
    } catch {
      return false;
    }
  }
}
