"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, X, ZoomIn } from "lucide-react";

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
  const lightboxRef = useRef<HTMLDialogElement>(null);

  if (images.length === 0) {
    return (
      <div className="flex aspect-[3/4] items-center justify-center bg-shell text-sm text-ink-muted">
        Görsel yok
      </div>
    );
  }

  const activeImage = images[activeIndex];

  function show(index: number) {
    setActiveIndex((index + images.length) % images.length);
  }

  return (
    <div className="flex flex-col-reverse gap-3 md:flex-row">
      {images.length > 1 && (
        <ul className="flex gap-3 md:flex-col">
          {images.map((image, index) => (
            <li key={`${image.url}-${index}`}>
              <button
                type="button"
                onClick={() => show(index)}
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

      <button
        type="button"
        onClick={() => lightboxRef.current?.showModal()}
        aria-label="Görseli büyüt"
        className="group relative aspect-[3/4] flex-1 cursor-zoom-in overflow-hidden bg-shell"
      >
        <Image
          src={activeImage.url}
          alt={activeImage.alt ?? productName}
          fill
          priority
          sizes="(min-width: 768px) 50vw, 100vw"
          className="object-cover"
        />
        <span className="absolute bottom-3 right-3 flex size-9 items-center justify-center rounded-full bg-cream/90 text-ink opacity-0 shadow transition-opacity group-hover:opacity-100">
          <ZoomIn className="size-4" strokeWidth={1.5} />
        </span>
      </button>

      <dialog
        ref={lightboxRef}
        className="m-auto max-h-[90vh] max-w-[90vw] border-0 bg-transparent p-0 backdrop:bg-ink/80"
        onClick={(event) => {
          if (event.target === event.currentTarget) lightboxRef.current?.close();
        }}
      >
        <div className="relative">
          <button
            type="button"
            onClick={() => lightboxRef.current?.close()}
            aria-label="Kapat"
            className="absolute right-2 top-2 z-10 flex size-9 items-center justify-center rounded-full bg-ink/60 text-cream hover:bg-ink/80 hover:text-white"
          >
            <X className="size-5" strokeWidth={1.5} />
          </button>

          <div className="relative h-[80vh] w-[min(90vw,60rem)]">
            <Image
              src={activeImage.url}
              alt={activeImage.alt ?? productName}
              fill
              sizes="90vw"
              className="object-contain"
            />
          </div>

          {images.length > 1 && (
            <>
              <button
                type="button"
                onClick={() => show(activeIndex - 1)}
                aria-label="Önceki görsel"
                className="absolute left-2 top-1/2 flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-cream/90 text-ink hover:bg-cream"
              >
                <ChevronLeft className="size-5" strokeWidth={1.5} />
              </button>
              <button
                type="button"
                onClick={() => show(activeIndex + 1)}
                aria-label="Sonraki görsel"
                className="absolute right-2 top-1/2 flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-cream/90 text-ink hover:bg-cream"
              >
                <ChevronRight className="size-5" strokeWidth={1.5} />
              </button>
            </>
          )}
        </div>
      </dialog>
    </div>
  );
}
