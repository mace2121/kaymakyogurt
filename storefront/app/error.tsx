"use client";

import { useEffect } from "react";
import Link from "next/link";

import { reportClientError } from "@/lib/monitoring";

type ErrorPageProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function ErrorPage({ error, reset }: ErrorPageProps) {
  useEffect(() => {
    console.error("Storefront route error:", error);
    void reportClientError({
      source: "route",
      message: error.message || "Route error",
      stack: error.stack,
      digest: error.digest,
      pathname: typeof window !== "undefined" ? window.location.pathname : undefined,
    });
  }, [error]);

  return (
    <div className="mx-auto flex min-h-[50vh] max-w-3xl flex-col items-center justify-center gap-4 rounded-xl border border-border bg-background px-6 py-12 text-center">
      <p className="text-xs font-semibold uppercase tracking-[0.24em] text-muted-foreground">
        Beklenmeyen hata
      </p>
      <h1 className="font-serif text-4xl font-semibold leading-none sm:text-5xl">
        Sayfa su an yuklenemedi
      </h1>
      <p className="max-w-2xl text-sm leading-7 text-muted-foreground sm:text-base">
        Gecici bir sorun olusmus olabilir. Sayfayi yeniden deneyebilir ya da ana sayfaya donebilirsin.
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <button
          className="rounded-xl bg-foreground px-5 py-3 text-sm font-semibold text-background transition hover:opacity-90"
          onClick={() => reset()}
          type="button"
        >
          Tekrar dene
        </button>
        <Link
          className="rounded-xl border border-border px-5 py-3 text-sm font-semibold text-foreground transition hover:bg-card"
          href="/"
        >
          Ana sayfaya dön
        </Link>
      </div>
    </div>
  );
}
