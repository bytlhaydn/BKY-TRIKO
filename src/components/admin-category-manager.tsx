"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Plus, Trash2, X } from "lucide-react";

import { deleteCategory, saveCategory } from "@/app/actions/admin-catalog";
import { cn } from "@/lib/utils";
import { ImageUploader } from "@/components/image-uploader";

export type CategoryRow = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  imageUrl: string | null;
  sortOrder: number;
  isActive: boolean;
  productCount: number;
};

const inputClass =
  "mt-1 w-full border border-border bg-cream px-3 py-2 text-sm outline-none focus:border-ink";

/**
 * Kategori görseli. Form `action` ile gönderildiği için seçilen adres gizli
 * bir input üzerinden FormData'ya taşınır. Durum bu bileşenin içinde durur;
 * form yeniden bağlandığında (key değişimi) kendiliğinden sıfırlanır.
 */
function CategoryImageField({ initialUrl }: { initialUrl: string }) {
  const [urls, setUrls] = useState<string[]>(initialUrl ? [initialUrl] : []);

  return (
    <>
      <input type="hidden" name="imageUrl" value={urls[0] ?? ""} />
      <ImageUploader
        value={urls}
        onChange={setUrls}
        multiple={false}
        label="Kategori Görseli"
        hint="Ana sayfadaki kategori kartında gösterilir."
      />
    </>
  );
}

export function AdminCategoryManager({
  categories,
}: {
  categories: CategoryRow[];
}) {
  const router = useRouter();
  const [editing, setEditing] = useState<CategoryRow | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; message: string } | null>(
    null,
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isPending, startTransition] = useTransition();

  function submit(formData: FormData) {
    setFeedback(null);
    setErrors({});

    startTransition(async () => {
      const result = await saveCategory(formData, editing?.id);
      if (result.ok) {
        setFeedback({ ok: true, message: result.message ?? "Kaydedildi." });
        setShowForm(false);
        setEditing(null);
        router.refresh();
      } else {
        setErrors(result.fieldErrors ?? {});
        setFeedback({
          ok: false,
          message: result.message ?? "Kaydedilemedi.",
        });
      }
    });
  }

  function remove(category: CategoryRow) {
    startTransition(async () => {
      const result = await deleteCategory(category.id);
      setFeedback({ ok: result.ok, message: result.message ?? "" });
      if (result.ok) router.refresh();
    });
  }

  return (
    <div>
      {feedback && (
        <p
          role="status"
          className={cn(
            "mb-5 border px-4 py-3 text-sm",
            feedback.ok
              ? "border-success/40 bg-success/5 text-success"
              : "border-danger/40 bg-danger/5 text-danger",
          )}
        >
          {feedback.message}
        </p>
      )}

      {!showForm && (
        <button
          type="button"
          onClick={() => {
            setEditing(null);
            setShowForm(true);
          }}
          className="flex items-center gap-1.5 bg-brand-dark px-5 py-2.5 text-sm text-white hover:bg-brand-deep"
        >
          <Plus className="size-4" />
          Yeni Kategori
        </button>
      )}

      {showForm && (
        <form
          action={submit}
          className="border border-border bg-shell p-5"
          key={editing?.id ?? "new"}
        >
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-medium text-ink">
              {editing ? "Kategoriyi Düzenle" : "Yeni Kategori"}
            </h2>
            <button
              type="button"
              onClick={() => {
                setShowForm(false);
                setEditing(null);
              }}
              className="p-1 text-ink-muted hover:text-ink"
              aria-label="Kapat"
            >
              <X className="size-4" />
            </button>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label>
              <span className="text-sm text-ink-soft">Kategori Adı *</span>
              <input
                name="name"
                defaultValue={editing?.name ?? ""}
                required
                className={inputClass}
              />
              {errors.name && (
                <span className="mt-1 block text-xs text-danger">{errors.name}</span>
              )}
            </label>

            <label>
              <span className="text-sm text-ink-soft">URL (boşsa addan üretilir)</span>
              <input
                name="slug"
                defaultValue={editing?.slug ?? ""}
                className={inputClass}
              />
            </label>

            <label className="sm:col-span-2">
              <span className="text-sm text-ink-soft">Açıklama</span>
              <textarea
                name="description"
                rows={2}
                defaultValue={editing?.description ?? ""}
                className={inputClass}
              />
            </label>

            <div className="sm:col-span-2">
              <CategoryImageField initialUrl={editing?.imageUrl ?? ""} />
              {errors.imageUrl && (
                <span className="mt-1 block text-xs text-danger">
                  {errors.imageUrl}
                </span>
              )}
            </div>

            <label>
              <span className="text-sm text-ink-soft">Sıra</span>
              <input
                name="sortOrder"
                type="number"
                defaultValue={editing?.sortOrder ?? 0}
                className={inputClass}
              />
            </label>
          </div>

          <label className="mt-4 flex items-center gap-2 text-sm text-ink-soft">
            <input
              type="checkbox"
              name="isActive"
              defaultChecked={editing?.isActive ?? true}
              className="size-4 accent-brand-dark"
            />
            Vitrinde göster
          </label>

          <button
            type="submit"
            disabled={isPending}
            className="mt-5 bg-brand-dark px-6 py-2.5 text-sm text-white hover:bg-brand-deep disabled:opacity-60"
          >
            {isPending ? "Kaydediliyor..." : "Kaydet"}
          </button>
        </form>
      )}

      <div className="mt-6 overflow-x-auto border border-border">
        <table className="w-full min-w-[36rem] text-sm">
          <thead className="bg-shell text-left text-xs text-ink-muted">
            <tr>
              <th className="px-4 py-3 font-medium">Kategori</th>
              <th className="px-4 py-3 font-medium">URL</th>
              <th className="px-4 py-3 font-medium">Ürün</th>
              <th className="px-4 py-3 font-medium">Durum</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-border bg-cream">
            {categories.map((category) => (
              <tr key={category.id}>
                <td className="px-4 py-3 text-ink">{category.name}</td>
                <td className="px-4 py-3 font-mono text-xs text-ink-muted">
                  /{category.slug}
                </td>
                <td className="px-4 py-3 text-xs text-ink-soft">
                  {category.productCount}
                </td>
                <td className="px-4 py-3">
                  <span
                    className={cn(
                      "border px-2 py-0.5 text-[0.625rem]",
                      category.isActive
                        ? "border-success/30 bg-success/10 text-success"
                        : "border-border bg-shell text-ink-muted",
                    )}
                  >
                    {category.isActive ? "Aktif" : "Gizli"}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setEditing(category);
                        setShowForm(true);
                      }}
                      className="p-1.5 text-ink-muted hover:text-ink"
                      aria-label="Düzenle"
                    >
                      <Pencil className="size-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => remove(category)}
                      disabled={isPending || category.productCount > 0}
                      title={
                        category.productCount > 0
                          ? "Kategoride ürün var, silinemez"
                          : "Sil"
                      }
                      className="p-1.5 text-ink-muted hover:text-danger disabled:opacity-30"
                      aria-label="Sil"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
