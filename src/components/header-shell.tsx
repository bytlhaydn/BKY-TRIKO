"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/utils";

/**
 * Başlığın zeminini yöneten kabuk.
 *
 * Ana sayfanın en üstünde başlık saydamdır ve hero fotoğrafının üzerine
 * biner; böylece görsel ekranı kesintisiz kaplar. Sayfa kaydırılınca zemin
 * yumuşak bir geçişle katılaşır.
 *
 * Diğer sayfalarda her zaman katı zemin kullanılır.
 *
 * Alt elemanların (bağlantılar, ikonlar) rengi data-transparent özniteliğine
 * göre globals.css içinde ayarlanır; her çocuğa ayrı sınıf vermek yerine tek
 * yerde toplandı.
 */
export function HeaderShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    if (!isHome) {
      setScrolled(true);
      return;
    }

    function onScroll() {
      setScrolled(window.scrollY > 24);
    }

    onScroll(); // sayfa kaydırılmış halde açılmış olabilir
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [isHome]);

  const transparent = isHome && !scrolled;

  return (
    <header
      data-transparent={transparent ? "" : undefined}
      className={cn(
        "sticky top-0 z-40 transition-colors duration-500",
        transparent
          ? "border-b border-white/10 bg-transparent"
          : "border-b border-border bg-cream/95 backdrop-blur",
      )}
    >
      {children}
    </header>
  );
}
