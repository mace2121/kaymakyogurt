"use client";

import { useEffect, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { shouldBypassImageOptimization } from "@/lib/utils";

type HeroSliderItem = {
  id: string;
  categoryLabel: string;
  title: string;
  description: string;
  ctaLabel: string;
  ctaHref: string;
  image: string;
  imageAlt: string;
};

type HomeHeroSliderProps = {
  slides: HeroSliderItem[];
};

export function HomeHeroSlider({ slides }: HomeHeroSliderProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const dragStartXRef = useRef<number | null>(null);
  const dragDeltaRef = useRef(0);

  useEffect(() => {
    if (slides.length <= 1) {
      return;
    }

    const intervalId = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % slides.length);
    }, 6500);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [slides.length]);

  if (slides.length === 0) {
    return null;
  }

  const activeSlide = slides[activeIndex] ?? slides[0];

  function goToPreviousSlide() {
    setActiveIndex((current) => (current - 1 + slides.length) % slides.length);
  }

  function goToNextSlide() {
    setActiveIndex((current) => (current + 1) % slides.length);
  }

  function handlePointerDown(event: ReactPointerEvent<HTMLElement>) {
    dragStartXRef.current = event.clientX;
    dragDeltaRef.current = 0;
  }

  function handlePointerMove(event: ReactPointerEvent<HTMLElement>) {
    if (dragStartXRef.current === null) {
      return;
    }

    dragDeltaRef.current = event.clientX - dragStartXRef.current;
  }

  function handlePointerEnd() {
    if (dragStartXRef.current === null) {
      return;
    }

    const delta = dragDeltaRef.current;

    dragStartXRef.current = null;
    dragDeltaRef.current = 0;

    if (Math.abs(delta) < 48) {
      return;
    }

    if (delta > 0) {
      goToPreviousSlide();
      return;
    }

    goToNextSlide();
  }

  return (
    <section
      className="relative overflow-hidden rounded-xl border border-border bg-card"
      data-testid="home-hero-slider"
      onPointerCancel={handlePointerEnd}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerEnd}
    >
      <div className="absolute inset-0">
        <Image
          alt={activeSlide.imageAlt}
          fill
          className="object-cover object-center"
          priority
          sizes="100vw"
          src={activeSlide.image}
          unoptimized={shouldBypassImageOptimization(activeSlide.image)}
        />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(246,245,242,0.24)_0%,rgba(246,245,242,0.3)_34%,rgba(246,245,242,0.42)_100%)] md:bg-[linear-gradient(90deg,rgba(246,245,242,0.94)_0%,rgba(246,245,242,0.82)_34%,rgba(246,245,242,0.34)_58%,rgba(246,245,242,0.1)_100%)]" />
      </div>

      <div className="relative lg:h-[500px]">
        <div className="flex min-h-[420px] cursor-grab flex-col p-5 active:cursor-grabbing sm:min-h-[460px] sm:p-6 md:p-8 lg:h-[500px] lg:p-10">
          <div className="flex items-center justify-between gap-3">
            <span className="inline-flex rounded-xl border border-border bg-background/92 px-3 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground sm:px-4 sm:text-sm">
              {activeSlide.categoryLabel}
            </span>
            <span className="text-xs text-muted-foreground sm:text-sm">
              {String(activeIndex + 1).padStart(2, "0")} / {String(slides.length).padStart(2, "0")}
            </span>
          </div>

          <div className="mt-auto max-w-[640px]">
            <div className="space-y-4 sm:space-y-5">
              <h1 className="max-w-3xl font-serif text-[1.95rem] font-semibold leading-[0.95] sm:text-[2.35rem] md:text-[2.75rem] lg:text-[3rem]">
                {activeSlide.title}
              </h1>
              <p className="max-w-xl text-sm leading-7 text-muted-foreground md:text-base">
                {activeSlide.description}
              </p>

              <Link
                className="inline-flex h-11 items-center self-start rounded-xl bg-foreground px-5 text-sm font-semibold text-background transition hover:bg-foreground/90"
                href={activeSlide.ctaHref}
              >
                {activeSlide.ctaLabel}
              </Link>
            </div>
          </div>

          <div className="flex items-center justify-end pt-6">
            <div className="flex items-center gap-2">
              {slides.map((slide, index) => (
                <button
                  key={slide.id}
                  aria-label={`${index + 1}. slide`}
                  className={`h-2 rounded-full transition-all ${
                    index === activeIndex
                      ? "w-10 bg-foreground"
                      : "w-2 bg-background/80 hover:bg-background"
                  }`}
                  onClick={() => setActiveIndex(index)}
                  type="button"
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
