"use client";

import { useState } from "react";
import type { MouseEvent as ReactMouseEvent } from "react";
import Image from "next/image";
import { ZoomIn } from "lucide-react";

import { cn, shouldBypassImageOptimization } from "@/lib/utils";

const FALLBACK_GALLERY_IMAGE = "/products/kahvalti.svg";

export function ProductGallery({
  name,
  images,
}: {
  name: string;
  images: string[];
}) {
  const galleryImages = images.length ? images : [FALLBACK_GALLERY_IMAGE];
  const [activeImage, setActiveImage] = useState(galleryImages[0]);
  const [isZoomActive, setIsZoomActive] = useState(false);
  const [zoomPosition, setZoomPosition] = useState({ x: 50, y: 50 });

  const displayedImage = galleryImages.includes(activeImage) ? activeImage : galleryImages[0];

  function handleMouseMove(event: ReactMouseEvent<HTMLDivElement>) {
    const bounds = event.currentTarget.getBoundingClientRect();
    const nextX = ((event.clientX - bounds.left) / bounds.width) * 100;
    const nextY = ((event.clientY - bounds.top) / bounds.height) * 100;

    setZoomPosition({
      x: Math.min(100, Math.max(0, nextX)),
      y: Math.min(100, Math.max(0, nextY)),
    });
  }

  function resetZoom() {
    setIsZoomActive(false);
    setZoomPosition({ x: 50, y: 50 });
  }

  return (
    <div className="space-y-4" data-testid="product-gallery">
      <div
        className="group relative aspect-square overflow-hidden rounded-xl border border-border bg-muted"
        data-testid="product-gallery-image"
        onMouseEnter={() => setIsZoomActive(true)}
        onMouseLeave={resetZoom}
        onMouseMove={handleMouseMove}
      >
        <div
          className="absolute inset-0 transition-transform duration-200 ease-out"
          style={{
            transform: isZoomActive ? "scale(1.8)" : "scale(1)",
            transformOrigin: `${zoomPosition.x}% ${zoomPosition.y}%`,
          }}
        >
          <Image
            alt={name}
            fill
            className="object-cover"
            draggable={false}
            priority
            sizes="(max-width: 1024px) 100vw, 50vw"
            src={displayedImage}
            unoptimized={shouldBypassImageOptimization(displayedImage)}
          />
        </div>

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-background/16 via-transparent to-transparent" />

        <div className="pointer-events-none absolute right-4 top-4 z-20 hidden items-center gap-2 rounded-xl border border-border/80 bg-background/92 px-3 py-2 text-xs font-medium text-muted-foreground shadow-sm backdrop-blur md:flex">
          <ZoomIn className="size-4" />
          Yakın bakmak için görselin üzerinde gezdir
        </div>

        {isZoomActive ? (
          <div
            className="pointer-events-none absolute z-20 hidden size-24 -translate-x-1/2 -translate-y-1/2 rounded-full border border-background/90 bg-background/10 shadow-[0_12px_40px_rgba(15,23,42,0.12)] backdrop-blur-[1px] md:block"
            style={{ left: `${zoomPosition.x}%`, top: `${zoomPosition.y}%` }}
          />
        ) : null}

        {galleryImages.length > 1 ? (
          <div className="absolute inset-x-0 bottom-4 z-20 px-4">
            <div className="mx-auto flex w-max max-w-full items-center gap-2 overflow-x-auto rounded-xl border border-border/80 bg-background/92 p-2 shadow-sm backdrop-blur">
              {galleryImages.map((image, index) => (
                <button
                  key={`${image}-${index}`}
                  aria-label={`${name} görsel ${index + 1}`}
                  aria-pressed={displayedImage === image}
                  className={cn(
                    "relative size-12 shrink-0 overflow-hidden rounded-xl border bg-card transition sm:size-14",
                    displayedImage === image
                      ? "border-foreground shadow-sm"
                      : "border-border hover:border-foreground/40",
                  )}
                  data-testid="product-gallery-thumb"
                  onClick={() => {
                    setActiveImage(image);
                    resetZoom();
                  }}
                  type="button"
                >
                  <Image
                    alt={`${name} galeri ${index + 1}`}
                    fill
                    className="object-cover"
                    sizes="56px"
                    src={image}
                    unoptimized={shouldBypassImageOptimization(image)}
                  />
                </button>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
