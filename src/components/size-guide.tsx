"use client";

import { useRef } from "react";
import { Ruler, X } from "lucide-react";

const SIZE_CHART = [
  { size: "XS", chest: "82–86", waist: "62–66", hip: "88–92" },
  { size: "S", chest: "86–90", waist: "66–70", hip: "92–96" },
  { size: "M", chest: "90–94", waist: "70–74", hip: "96–100" },
  { size: "L", chest: "94–98", waist: "74–78", hip: "100–104" },
  { size: "XL", chest: "98–104", waist: "78–84", hip: "104–110" },
  { size: "XXL", chest: "104–110", waist: "84–90", hip: "110–116" },
];

/** Native <dialog> kullanıyor: ek bir kütüphane olmadan erişilebilir modal
 * (Escape ile kapanma, odak yönetimi, backdrop tarayıcıdan gelir). */
export function SizeGuide() {
  const dialogRef = useRef<HTMLDialogElement>(null);

  return (
    <>
      <button
        type="button"
        onClick={() => dialogRef.current?.showModal()}
        className="inline-flex items-center gap-1.5 text-xs text-ink-muted underline underline-offset-4 hover:text-ink"
      >
        <Ruler className="size-3.5" strokeWidth={1.5} />
        Beden Tablosu
      </button>

      <dialog
        ref={dialogRef}
        className="m-auto w-full max-w-md border border-border bg-cream p-0 backdrop:bg-ink/40"
        onClick={(event) => {
          if (event.target === event.currentTarget) dialogRef.current?.close();
        }}
      >
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <h2 className="font-display text-base text-ink">Beden Tablosu</h2>
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            aria-label="Kapat"
            className="text-ink-muted hover:text-ink"
          >
            <X className="size-4" strokeWidth={1.5} />
          </button>
        </div>

        <div className="overflow-x-auto px-5 py-4">
          <table className="w-full min-w-[22rem] text-sm">
            <thead>
              <tr className="border-b border-border text-left text-xs text-ink-muted">
                <th className="py-2 font-medium">Beden</th>
                <th className="py-2 font-medium">Göğüs (cm)</th>
                <th className="py-2 font-medium">Bel (cm)</th>
                <th className="py-2 font-medium">Kalça (cm)</th>
              </tr>
            </thead>
            <tbody>
              {SIZE_CHART.map((row) => (
                <tr key={row.size} className="border-b border-border last:border-0">
                  <td className="py-2 font-medium text-ink">{row.size}</td>
                  <td className="py-2 text-ink-soft">{row.chest}</td>
                  <td className="py-2 text-ink-soft">{row.waist}</td>
                  <td className="py-2 text-ink-soft">{row.hip}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="border-t border-border px-5 py-3.5 text-xs leading-relaxed text-ink-muted">
          Ölçüler yaklaşık değerlerdir; örgü yapısına göre modelden modele
          ±2 cm farklılık gösterebilir. Ürün açıklamasındaki model ölçüsü ile
          birlikte değerlendirin.
        </p>
      </dialog>
    </>
  );
}
