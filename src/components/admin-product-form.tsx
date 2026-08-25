"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Plus, Trash2, Wand2 } from "lucide-react";

import { saveProduct } from "@/app/actions/admin-products";
import { slugify } from "@/lib/utils";
import { cn } from "@/lib/utils";
import { ImageUploader } from "@/components/image-uploader";

type VariantRow = {
  id?: string;
  size: string;
  color: string;
  colorHex: string;
  sku: string;
  stock: number;
  priceOverride: string;
  isActive: boolean;
};

export type ProductFormData = {
  id?: string;
  name: string;
  slug: string;
  description: string;
  categoryId: string;
  basePrice: string;
  comparePrice: string;
  material: string;
  careInstructions: string;
  modelInfo: string;
  isActive: boolean;
  isFeatured: boolean;
  metaTitle: string;
  metaDescription: string;
  images: string[];
  variants: VariantRow[];
};

const EMPTY_FORM: ProductFormData = {
  name: "",
  slug: "",
  description: "",
  categoryId: "",
  basePrice: "",
  comparePrice: "",
  material: "",
  careInstructions: "",
  modelInfo: "",
  isActive: true,
  isFeatured: false,
  metaTitle: "",
  metaDescription: "",
  images: [],
  variants: [],
};

function makeSku(productName: string, size: string, color: string) {
  const base = slugify(productName).replace(/-/g, "").toUpperCase().slice(0, 8);
  const colorCode = slugify(color).replace(/-/g, "").toUpperCase().slice(0, 3);
  return `${base || "URUN"}-${size.toUpperCase()}-${colorCode}`;
}

function Label({ children }: { children: React.ReactNode }) {
  return <span className="block text-sm text-ink-soft">{children}</span>;
}

const inputClass =
  "mt-1.5 w-full border border-border bg-cream px-3 py-2 text-sm text-ink outline-none focus:border-ink";

export function AdminProductForm({
  categories,
  initial,
}: {
  categories: { id: string; name: string }[];
  initial?: ProductFormData;
}) {
  const router = useRouter();
  const [form, setForm] = useState<ProductFormData>(initial ?? EMPTY_FORM);
  const [matrixSizes, setMatrixSizes] = useState("S, M, L");
  const [matrixColors, setMatrixColors] = useState("Ekru, Antrasit");
  const [feedback, setFeedback] = useState<{ ok: boolean; message: string } | null>(
    null,
  );
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [isPending, startTransition] = useTransition();

  function update<K extends keyof ProductFormData>(
    key: K,
    value: ProductFormData[K],
  ) {
    setForm((previous) => ({ ...previous, [key]: value }));
  }

  function updateVariant(index: number, patch: Partial<VariantRow>) {
    setForm((previous) => ({
      ...previous,
      variants: previous.variants.map((variant, i) =>
        i === index ? { ...variant, ...patch } : variant,
      ),
    }));
  }

  function addVariant() {
    setForm((previous) => ({
      ...previous,
      variants: [
        ...previous.variants,
        {
          size: "",
          color: "",
          colorHex: "",
          sku: "",
          stock: 0,
          priceOverride: "",
          isActive: true,
        },
      ],
    }));
  }

  function removeVariant(index: number) {
    setForm((previous) => ({
      ...previous,
      variants: previous.variants.filter((_, i) => i !== index),
    }));
  }

  /** Beden ve renk listelerinden tüm kombinasyonları üretir. */
  function generateMatrix() {
    const sizes = matrixSizes
      .split(",")
      .map((value) => value.trim())
      .filter(Boolean);
    const colors = matrixColors
      .split(",")
      .map((value) => value.trim())
      .filter(Boolean);

    if (sizes.length === 0 || colors.length === 0) return;

    setForm((previous) => {
      const existing = new Map(
        previous.variants.map((variant) => [
          `${variant.size.toLowerCase()}|${variant.color.toLowerCase()}`,
          variant,
        ]),
      );

      for (const color of colors) {
        for (const size of sizes) {
          const key = `${size.toLowerCase()}|${color.toLowerCase()}`;
          if (existing.has(key)) continue;
          existing.set(key, {
            size,
            color,
            colorHex: "",
            sku: makeSku(previous.name, size, color),
            stock: 0,
            priceOverride: "",
            isActive: true,
          });
        }
      }

      return { ...previous, variants: Array.from(existing.values()) };
    });
  }


  function submit() {
    setFeedback(null);
    setFieldErrors({});

    startTransition(async () => {
      const result = await saveProduct(
        {
          name: form.name,
          slug: form.slug,
          description: form.description,
          categoryId: form.categoryId || null,
          basePrice: Number(form.basePrice),
          comparePrice: form.comparePrice ? Number(form.comparePrice) : null,
          material: form.material,
          careInstructions: form.careInstructions,
          modelInfo: form.modelInfo,
          isActive: form.isActive,
          isFeatured: form.isFeatured,
          metaTitle: form.metaTitle,
          metaDescription: form.metaDescription,
          images: form.images,
          variants: form.variants.map((variant) => ({
            id: variant.id,
            size: variant.size,
            color: variant.color,
            colorHex: variant.colorHex,
            sku: variant.sku,
            stock: Number(variant.stock),
            priceOverride: variant.priceOverride
              ? Number(variant.priceOverride)
              : null,
            isActive: variant.isActive,
          })),
        },
        form.id,
      );

      if (result.ok) {
        setFeedback({ ok: true, message: result.message ?? "Kaydedildi." });
        router.push("/yonetim/urunler");
        router.refresh();
      } else {
        setFieldErrors(result.fieldErrors ?? {});
        setFeedback({
          ok: false,
          message:
            result.message ??
            "Formda eksik veya hatalı alanlar var. Lütfen kontrol edin.",
        });
      }
    });
  }

  return (
    <div className="space-y-8">
      {feedback && (
        <p
          role="status"
          className={cn(
            "border px-4 py-3 text-sm",
            feedback.ok
              ? "border-success/40 bg-success/5 text-success"
              : "border-danger/40 bg-danger/5 text-danger",
          )}
        >
          {feedback.message}
        </p>
      )}

      {/* --- Temel bilgiler --- */}
      <section className="border border-border bg-shell p-5">
        <h2 className="text-sm font-medium text-ink">Temel Bilgiler</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="sm:col-span-2">
            <Label>Ürün Adı *</Label>
            <input
              value={form.name}
              onChange={(event) => update("name", event.target.value)}
              className={inputClass}
            />
            {fieldErrors.name && (
              <span className="mt-1 block text-xs text-danger">
                {fieldErrors.name}
              </span>
            )}
          </label>

          <label>
            <Label>URL Adresi (boşsa addan üretilir)</Label>
            <input
              value={form.slug}
              onChange={(event) => update("slug", event.target.value)}
              placeholder={slugify(form.name)}
              className={inputClass}
            />
          </label>

          <label>
            <Label>Kategori</Label>
            <select
              value={form.categoryId}
              onChange={(event) => update("categoryId", event.target.value)}
              className={inputClass}
            >
              <option value="">Kategorisiz</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </label>

          <label>
            <Label>Fiyat (TL) *</Label>
            <input
              type="number"
              step="0.01"
              min="0"
              value={form.basePrice}
              onChange={(event) => update("basePrice", event.target.value)}
              className={inputClass}
            />
            {fieldErrors.basePrice && (
              <span className="mt-1 block text-xs text-danger">
                {fieldErrors.basePrice}
              </span>
            )}
          </label>

          <label>
            <Label>Eski Fiyat (üstü çizili gösterilir)</Label>
            <input
              type="number"
              step="0.01"
              min="0"
              value={form.comparePrice}
              onChange={(event) => update("comparePrice", event.target.value)}
              className={inputClass}
            />
          </label>

          <label className="sm:col-span-2">
            <Label>Açıklama</Label>
            <textarea
              rows={4}
              value={form.description}
              onChange={(event) => update("description", event.target.value)}
              className={inputClass}
            />
          </label>

          <label>
            <Label>Malzeme</Label>
            <input
              value={form.material}
              onChange={(event) => update("material", event.target.value)}
              placeholder="%70 Akrilik, %30 Yün"
              className={inputClass}
            />
          </label>

          <label>
            <Label>Yıkama Talimatı</Label>
            <input
              value={form.careInstructions}
              onChange={(event) => update("careInstructions", event.target.value)}
              className={inputClass}
            />
          </label>

          <label className="sm:col-span-2">
            <Label>Model Ölçüleri</Label>
            <input
              value={form.modelInfo}
              onChange={(event) => update("modelInfo", event.target.value)}
              placeholder="Model 1.75 boyunda, M beden giymektedir."
              className={inputClass}
            />
          </label>
        </div>

        <div className="mt-5 flex flex-wrap gap-5">
          <label className="flex items-center gap-2 text-sm text-ink-soft">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(event) => update("isActive", event.target.checked)}
              className="size-4 accent-brand-dark"
            />
            Satışta
          </label>
          <label className="flex items-center gap-2 text-sm text-ink-soft">
            <input
              type="checkbox"
              checked={form.isFeatured}
              onChange={(event) => update("isFeatured", event.target.checked)}
              className="size-4 accent-brand-dark"
            />
            Ana sayfada öne çıkar
          </label>
        </div>
      </section>

      {/* --- Görseller --- */}
      <section className="border border-border bg-shell p-5">
        <h2 className="text-sm font-medium text-ink">Görseller</h2>
        <div className="mt-3">
          <ImageUploader
            value={form.images}
            onChange={(urls) => update("images", urls)}
            label=""
            hint="İlk görsel ürün kartında kapak olarak kullanılır."
          />
        </div>
      </section>

      {/* --- Varyantlar --- */}
      <section className="border border-border bg-shell p-5">
        <h2 className="text-sm font-medium text-ink">Beden ve Renk Seçenekleri</h2>
        <p className="mt-1 text-xs text-ink-muted">
          Stok her beden-renk kombinasyonu için ayrı tutulur.
        </p>

        {/* Matris üretici */}
        <div className="mt-4 grid gap-2 border border-border bg-cream p-3 sm:grid-cols-[1fr_1fr_auto]">
          <label>
            <span className="text-xs text-ink-muted">Bedenler (virgülle)</span>
            <input
              value={matrixSizes}
              onChange={(event) => setMatrixSizes(event.target.value)}
              className="mt-1 w-full border border-border bg-cream px-2.5 py-1.5 text-sm"
            />
          </label>
          <label>
            <span className="text-xs text-ink-muted">Renkler (virgülle)</span>
            <input
              value={matrixColors}
              onChange={(event) => setMatrixColors(event.target.value)}
              className="mt-1 w-full border border-border bg-cream px-2.5 py-1.5 text-sm"
            />
          </label>
          <button
            type="button"
            onClick={generateMatrix}
            className="flex items-center justify-center gap-1.5 self-end border border-ink px-4 py-1.5 text-sm text-ink hover:bg-ink hover:text-cream"
          >
            <Wand2 className="size-3.5" />
            Oluştur
          </button>
        </div>

        {form.variants.length === 0 ? (
          <p className="mt-4 text-sm text-ink-muted">
            Henüz seçenek eklenmedi.
          </p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[44rem] text-sm">
              <thead className="text-left text-xs text-ink-muted">
                <tr>
                  <th className="pb-2 font-medium">Beden</th>
                  <th className="pb-2 font-medium">Renk</th>
                  <th className="pb-2 font-medium">Renk Kodu</th>
                  <th className="pb-2 font-medium">SKU</th>
                  <th className="pb-2 font-medium">Stok</th>
                  <th className="pb-2 font-medium">Özel Fiyat</th>
                  <th className="pb-2" />
                </tr>
              </thead>
              <tbody>
                {form.variants.map((variant, index) => (
                  <tr key={variant.id ?? `new-${index}`}>
                    <td className="pr-2 pt-2">
                      <input
                        value={variant.size}
                        onChange={(event) =>
                          updateVariant(index, { size: event.target.value })
                        }
                        className="w-16 border border-border bg-cream px-2 py-1.5 text-sm"
                      />
                    </td>
                    <td className="pr-2 pt-2">
                      <input
                        value={variant.color}
                        onChange={(event) =>
                          updateVariant(index, { color: event.target.value })
                        }
                        className="w-28 border border-border bg-cream px-2 py-1.5 text-sm"
                      />
                    </td>
                    <td className="pr-2 pt-2">
                      <input
                        type="color"
                        value={variant.colorHex || "#e3e9e4"}
                        onChange={(event) =>
                          updateVariant(index, { colorHex: event.target.value })
                        }
                        className="h-8 w-12 border border-border bg-cream"
                      />
                    </td>
                    <td className="pr-2 pt-2">
                      <input
                        value={variant.sku}
                        onChange={(event) =>
                          updateVariant(index, { sku: event.target.value })
                        }
                        className="w-40 border border-border bg-cream px-2 py-1.5 font-mono text-xs"
                      />
                    </td>
                    <td className="pr-2 pt-2">
                      <input
                        type="number"
                        min="0"
                        value={variant.stock}
                        onChange={(event) =>
                          updateVariant(index, {
                            stock: Number(event.target.value),
                          })
                        }
                        className="w-20 border border-border bg-cream px-2 py-1.5 text-sm"
                      />
                    </td>
                    <td className="pr-2 pt-2">
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={variant.priceOverride}
                        onChange={(event) =>
                          updateVariant(index, {
                            priceOverride: event.target.value,
                          })
                        }
                        placeholder="—"
                        className="w-24 border border-border bg-cream px-2 py-1.5 text-sm"
                      />
                    </td>
                    <td className="pt-2">
                      <button
                        type="button"
                        onClick={() => removeVariant(index)}
                        className="p-1.5 text-ink-muted hover:text-danger"
                        aria-label="Seçeneği kaldır"
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <button
          type="button"
          onClick={addVariant}
          className="mt-4 flex items-center gap-1.5 border border-border px-4 py-2 text-sm text-ink-soft hover:border-ink hover:text-ink"
        >
          <Plus className="size-3.5" />
          Satır ekle
        </button>

        {fieldErrors.variants && (
          <p className="mt-2 text-xs text-danger">{fieldErrors.variants}</p>
        )}
      </section>

      {/* --- SEO --- */}
      <section className="border border-border bg-shell p-5">
        <h2 className="text-sm font-medium text-ink">Arama Motoru (SEO)</h2>
        <div className="mt-4 grid gap-4">
          <label>
            <Label>Sayfa Başlığı</Label>
            <input
              value={form.metaTitle}
              onChange={(event) => update("metaTitle", event.target.value)}
              placeholder={form.name}
              className={inputClass}
            />
          </label>
          <label>
            <Label>Açıklama (155 karakter önerilir)</Label>
            <textarea
              rows={2}
              value={form.metaDescription}
              onChange={(event) => update("metaDescription", event.target.value)}
              className={inputClass}
            />
          </label>
        </div>
      </section>

      <div className="flex gap-3">
        <button
          type="button"
          onClick={submit}
          disabled={isPending}
          className="flex items-center gap-2 bg-brand-dark px-7 py-3 text-sm text-white transition-colors hover:bg-brand-deep disabled:opacity-60"
        >
          {isPending && <Loader2 className="size-4 animate-spin" />}
          {isPending ? "Kaydediliyor..." : "Ürünü Kaydet"}
        </button>
        <button
          type="button"
          onClick={() => router.push("/yonetim/urunler")}
          className="border border-border px-7 py-3 text-sm text-ink-soft hover:border-ink hover:text-ink"
        >
          Vazgeç
        </button>
      </div>
    </div>
  );
}
