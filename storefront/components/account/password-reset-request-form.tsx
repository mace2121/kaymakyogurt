"use client";

import { useState, useTransition } from "react";
import Link from "next/link";

import { Button, buttonStyles } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type PasswordResetRequestFormProps = {
  returnTo: string;
  initialEmail?: string;
};

type FormStatus =
  | { type: "idle"; message: string }
  | { type: "success"; message: string }
  | { type: "error"; message: string };

export function PasswordResetRequestForm({
  returnTo,
  initialEmail = "",
}: PasswordResetRequestFormProps) {
  const [status, setStatus] = useState<FormStatus>({ type: "idle", message: "" });
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") ?? "").trim().toLowerCase();

    if (!email) {
      setStatus({
        type: "error",
        message: "E-posta zorunludur.",
      });
      return;
    }

    startTransition(async () => {
      setStatus({ type: "idle", message: "" });
      setPreviewUrl(null);

      try {
        const response = await fetch("/api/auth/password/request", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ email }),
        });
        const result = (await response.json().catch(() => null)) as
          | {
              ok?: boolean;
              message?: string;
              previewUrl?: string;
            }
          | null;

        if (!response.ok || !result?.ok) {
          setStatus({
            type: "error",
            message: result?.message ?? "Şifre sıfırlama isteği oluşturulamadı.",
          });
          return;
        }

        setStatus({
          type: "success",
          message:
            result.message ??
            "E-posta kayıtlıysa sıfırlamak için bağlantı oluşturuldu.",
        });
        setPreviewUrl(result.previewUrl ?? null);
      } catch {
        setStatus({
          type: "error",
          message: "Bağlantı kurulurken bir sorun oluştu.",
        });
      }
    });
  }

  return (
    <section className="rounded-xl border border-border bg-background p-6 sm:p-8">
      <div className="space-y-3">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-muted-foreground">
          Şifre sıfırlama
        </p>
        <h1 className="font-serif text-[2.2rem] font-semibold leading-[0.95] md:text-[2.7rem]">
          Şifreni yenile
        </h1>
        <p className="max-w-xl text-sm leading-7 text-muted-foreground md:text-base">
          Hesabına ait e-posta adresini gir. Kayıtlı bir hesap varsa sıfırlama akışı başlatılır.
        </p>
      </div>

      <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
        <label className="space-y-2 text-sm">
          <span>E-posta</span>
          <Input defaultValue={initialEmail} name="email" placeholder="ornek@mail.com" required type="email" />
        </label>

        {status.type !== "idle" ? (
          <p
            className={cn(
              "text-sm",
              status.type === "success" ? "text-emerald-600" : "text-rose-600",
            )}
          >
            {status.message}
          </p>
        ) : null}

        {previewUrl ? (
          <div className="rounded-xl border border-border bg-card p-4">
            <p className="text-sm leading-6 text-muted-foreground">
              Geliştirme ortamında sıfırlama bağlantısını doğrudan açabilirsin.
            </p>
            <Link
              className={buttonStyles({ className: "mt-3 w-full sm:w-auto", variant: "outline" })}
              href={previewUrl}
            >
              Sıfırlama ekranını aç
            </Link>
          </div>
        ) : null}

        <div className="flex flex-wrap gap-3">
          <Button disabled={isPending} size="lg" type="submit">
            {isPending ? "Gönderiliyor..." : "Sıfırlama bağlantısı gönder"}
          </Button>
          <Link
            className={buttonStyles({ size: "lg", variant: "outline" })}
            href={`/giris?returnTo=${encodeURIComponent(returnTo)}`}
          >
            Girişe dön
          </Link>
        </div>
      </form>
    </section>
  );
}
