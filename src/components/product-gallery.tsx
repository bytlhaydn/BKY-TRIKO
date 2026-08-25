"use client";

import { useState } from "react";
import Image from "next/image";

import { cn } from "@/lib/utils";

type GalleryImage = { url: string; alt: string | null };

export function ProductGallery({
  images,
  productName,
}: {
  images: GalleryImage[];
  productName: string;
}) {
  const [activeIndex, setActiveIndex] = useState(0);

  if (images.length === 0) {
    return (
      <div className="flex aspect-[3/4] items-center justify-center bg-shell text-sm text-ink-muted">
        Görsel yok
      </div>
    );
  }

  const activeImage = images[activeIndex];

  return (
    <div className="flex flex-col-reverse gap-3 md:flex-row">
      {images.length > 1 && (
        <ul className="flex gap-3 md:flex-col">
          {images.map((image, index) => (
            <li key={`${image.url}-${index}`}>
              <button
                type="button"
                onClick={() => setActiveIndex(index)}
                aria-label={`${index + 1}. görseli göster`}
                aria-current={index === activeIndex}
                className={cn(
                  "relative size-20 overflow-hidden border transition",
                  index === activeIndex
                    ? "border-ink"
                    : "border-border hover:border-ink-muted",
                )}
              >
                <Image
                  src={image.url}
                  alt=""
                  fill
                  sizes="80px"
                  className="object-cover"
                />
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="relative aspect-[3/4] flex-1 overflow-hidden bg-shell">
        <Image
          src={activeImage.url}
          alt={activeImage.alt ?? productName}
          fill
          priority
          sizes="(min-width: 768px) 50vw, 100vw"
          className="object-cover"
        />
      </div>
    </div>
  );
}
