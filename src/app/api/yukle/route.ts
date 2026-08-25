import { NextResponse, type NextRequest } from "next/server";

import { isAdmin } from "@/lib/dal";
import { getStorageProvider, MAX_UPLOAD_BYTES } from "@/lib/storage";

/**
 * Görsel yükleme ucu. Yalnızca yöneticiler kullanabilir.
 *
 * Dosya adı istemciden alınmaz, tür hem MIME hem içerik imzasıyla doğrulanır
 * ve boyut sınırlanır (bkz. lib/storage/types.ts).
 */
export async function POST(request: NextRequest) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Yetkiniz yok." }, { status: 403 });
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "Geçersiz istek." }, { status: 400 });
  }

  const file = formData.get("file");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Dosya bulunamadı." }, { status: 400 });
  }

  if (file.size > MAX_UPLOAD_BYTES) {
    return NextResponse.json(
      { error: "Dosya çok büyük." },
      { status: 413 },
    );
  }

  const result = await getStorageProvider().upload(file);

  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }

  return NextResponse.json({ url: result.url, key: result.key });
}
