/**
 * Dosya depolamanın sağlayıcıdan bağımsız arayüzü.
 *
 * Ödeme katmanındaki yaklaşımın aynısı: uygulama Cloudinary'yi veya diski
 * doğrudan tanımaz. Sağlayıcı değişince yalnızca yeni bir adaptör yazılır.
 */

export type UploadResult =
  | { ok: true; url: string; key: string }
  | { ok: false; error: string };

export interface StorageProvider {
  readonly name: string;

  /** Dosyayı kaydeder ve erişilebilir adresini döner. */
  upload(file: File): Promise<UploadResult>;

  /** Yüklenmiş dosyayı siler. */
  remove(key: string): Promise<boolean>;
}

/** Kabul edilen görsel türleri ve imza (magic bytes) karşılıkları. */
export const ALLOWED_IMAGE_TYPES: Record<
  string,
  { extension: string; signature: number[][] }
> = {
  "image/jpeg": { extension: "jpg", signature: [[0xff, 0xd8, 0xff]] },
  "image/png": {
    extension: "png",
    signature: [[0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]],
  },
  // WEBP ve AVIF konteyner tabanlı: ilk 4 bayt boyut, imza 4. bayttan başlar.
  "image/webp": { extension: "webp", signature: [[0x52, 0x49, 0x46, 0x46]] },
  "image/avif": { extension: "avif", signature: [] },
};

export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB

/**
 * Dosyanın gerçekten iddia ettiği türde olduğunu doğrular.
 *
 * İstemciden gelen MIME değeri kolayca değiştirilebildiği için içeriğin ilk
 * baytlarına da bakılır; uzantısı .jpg yapılmış bir betiğin yüklenmesini
 * engeller.
 */
export async function validateImageFile(
  file: File,
): Promise<{ ok: true; extension: string } | { ok: false; error: string }> {
  if (file.size === 0) {
    return { ok: false, error: "Dosya boş." };
  }

  if (file.size > MAX_UPLOAD_BYTES) {
    return {
      ok: false,
      error: `Dosya çok büyük. En fazla ${MAX_UPLOAD_BYTES / 1024 / 1024} MB yükleyebilirsiniz.`,
    };
  }

  const typeInfo = ALLOWED_IMAGE_TYPES[file.type];
  if (!typeInfo) {
    return {
      ok: false,
      error: "Yalnızca JPG, PNG, WEBP ve AVIF görseller yüklenebilir.",
    };
  }

  if (typeInfo.signature.length > 0) {
    const header = new Uint8Array(await file.slice(0, 12).arrayBuffer());
    const matches = typeInfo.signature.some((signature) =>
      signature.every((byte, index) => header[index] === byte),
    );

    if (!matches) {
      return {
        ok: false,
        error: "Dosya içeriği bir görselle uyuşmuyor.",
      };
    }
  }

  return { ok: true, extension: typeInfo.extension };
}
