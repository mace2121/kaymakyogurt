"use client";

import { useEffect } from "react";
import Link from "next/link";

import { reportClientError } from "@/lib/monitoring";

type GlobalErrorPageProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function GlobalErrorPage({
  error,
  reset,
}: GlobalErrorPageProps) {
  useEffect(() => {
    console.error("Storefront global error:", error);
    void reportClientError({
      source: "global",
      message: error.message || "Global error",
      stack: error.stack,
      digest: error.digest,
      pathname: typeof window !== "undefined" ? window.location.pathname : undefined,
    });
  }, [error]);

  return (
    <html lang="tr">
      <body>
        <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background px-6 text-center text-foreground">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-muted-foreground">
            Sistem hatası
          </p>
          <h1 className="font-serif text-4xl font-semibold leading-none sm:text-5xl">
            Mağaza şu an kullanılamıyor
          </h1>
          <p className="max-w-2xl text-sm leading-7 text-muted-foreground sm:text-base">
            Beklenmeyen bir hata oluştu. Biraz sonra tekrar deneyebilir ya da ana sayfaya dönebilirsin.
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
      </body>
    </html>
  );
}
