import Link from "next/link";

/**
 * Saf HTML form (GET). Checkbox/inputlara "use client" gerekmiyor - tarayıcı
 * form gönderiminde aynı isimli checkbox'ları otomatik `?beden=S&beden=M`
 * şeklinde diziye çeviriyor, sunucu tarafı bunu doğrudan okuyor.
 */
export function ProductFilters({
  sizes,
  colors,
  basePath,
  currentSizes,
  currentColors,
  minPrice,
  maxPrice,
  sort,
  searchQuery,
  hasActiveFilters,
}: {
  sizes: string[];
  colors: { name: string; hex: string | null }[];
  basePath: string;
  currentSizes: string[];
  currentColors: string[];
  minPrice?: string;
  maxPrice?: string;
  sort: string;
  searchQuery?: string;
  hasActiveFilters: boolean;
}) {
  if (sizes.length === 0 && colors.length === 0) return null;

  return (
    <form
      action={basePath}
      method="GET"
      className="space-y-6 border border-border bg-shell p-5"
    >
      {sort !== "yeni" && <input type="hidden" name="sirala" value={sort} />}
      {searchQuery && <input type="hidden" name="q" value={searchQuery} />}

      <div className="flex items-center justify-between">
        <h2 className="text-sm font-medium text-ink">Filtrele</h2>
        {hasActiveFilters && (
          <Link
            href={basePath}
            className="text-xs text-ink-muted underline underline-offset-4 hover:text-ink"
          >
            Temizle
          </Link>
        )}
      </div>

      {sizes.length > 0 && (
        <fieldset>
          <legend className="text-xs font-medium text-ink-soft">Beden</legend>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {sizes.map((size) => {
              const checked = currentSizes.includes(size);
              return (
                <label
                  key={size}
                  className={`cursor-pointer border px-3 py-1.5 text-sm transition-colors ${
                    checked
                      ? "border-ink bg-ink text-cream"
                      : "border-border-strong text-ink-soft hover:border-ink"
                  }`}
                >
                  <input
                    type="checkbox"
                    name="beden"
                    value={size}
                    defaultChecked={checked}
                    className="sr-only"
                  />
                  {size}
                </label>
              );
            })}
          </div>
        </fieldset>
      )}

      {colors.length > 0 && (
        <fieldset>
          <legend className="text-xs font-medium text-ink-soft">Renk</legend>
          <div className="mt-2.5 space-y-2">
            {colors.map((color) => {
              const checked = currentColors.includes(color.name);
              return (
                <label
                  key={color.name}
                  className="flex cursor-pointer items-center gap-2.5 text-sm text-ink-soft hover:text-ink"
                >
                  <input
                    type="checkbox"
                    name="renk"
                    value={color.name}
                    defaultChecked={checked}
                    className="size-4 accent-brand-dark"
                  />
                  <span
                    aria-hidden
                    className="size-4 rounded-full border border-border-strong"
                    style={{ backgroundColor: color.hex || undefined }}
                  />
                  {color.name}
                </label>
              );
            })}
          </div>
        </fieldset>
      )}

      <fieldset>
        <legend className="text-xs font-medium text-ink-soft">Fiyat (₺)</legend>
        <div className="mt-2.5 flex items-center gap-2">
          <input
            type="number"
            name="fiyatMin"
            min={0}
            placeholder="En az"
            defaultValue={minPrice}
            className="w-full border border-border bg-cream px-2.5 py-1.5 text-sm"
          />
          <span className="text-ink-muted">–</span>
          <input
            type="number"
            name="fiyatMax"
            min={0}
            placeholder="En çok"
            defaultValue={maxPrice}
            className="w-full border border-border bg-cream px-2.5 py-1.5 text-sm"
          />
        </div>
      </fieldset>

      <button
        type="submit"
        className="w-full bg-brand-dark px-4 py-2.5 text-sm text-white transition-colors hover:bg-brand-deep"
      >
        Uygula
      </button>
    </form>
  );
}
