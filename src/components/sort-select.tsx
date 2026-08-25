"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";

const OPTIONS = [
  { value: "yeni", label: "En Yeniler" },
  { value: "artan-fiyat", label: "Fiyat: Düşükten Yükseğe" },
  { value: "azalan-fiyat", label: "Fiyat: Yüksekten Düşüğe" },
];

export function SortSelect({ current }: { current: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  function handleChange(value: string) {
    const params = new URLSearchParams(searchParams);
    params.set("sirala", value);
    params.delete("sayfa"); // sıralama değişince ilk sayfaya dön
    router.push(`${pathname}?${params.toString()}`);
  }

  return (
    <label className="flex items-center gap-2 text-sm">
      <span className="text-ink-muted">Sırala</span>
      <select
        value={current}
        onChange={(event) => handleChange(event.target.value)}
        className="border border-border bg-cream px-3 py-2 text-sm text-ink"
      >
        {OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}
