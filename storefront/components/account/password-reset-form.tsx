"use client";

import { useState, useTransition } from "react";
import Link from "next/link";

import { Button, buttonStyles } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type PasswordResetFormProps = {
  token: string;
  email?: string;
  returnTo: string;
};

type FormStatus =
  | { type: "idle"; message: string }
  | { type: "success"; message: string }
  | { type: "error"; message: string };

export function PasswordResetForm({
  token,
  email,
  returnTo,
}: PasswordResetFormProps) {
  const [status, setStatus] = useState<FormStatus>({ type: "idle", message: "" });
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    const password = String(formData.get("password") ?? "").trim();
    const confirmPassword = String(formData.get("confirmPassword") ?? "").trim();

    if (!password || !confirmPassword) {
      setStatus({
        type: "error",
        message: "Yeni şifre ve tekrar alanı zorunludur.",
      });
      return;
    }

    if (password !== confirmPassword) {
      setStatus({
        type: "error",
        message: "Şifre tekrar alanı eşleşmiyor.",
      });
      return;
    }

    startTransition(async () => {
      setStatus({ type: "idle", message: "" });

      try {
        const response = await fetch("/api/auth/password/reset", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            token,
            password,
          }),
        });
        const result = (await response.json().catch(() => null)) as
          | {
              ok?: boolean;
              message?: string;
            }
          | null;

        if (!response.ok || !result?.ok) {
          setStatus({
            type: "error",
            message:
              result?.message ?? "Şifre güncellenemedi. Bağlantı geçersiz olabilir.",
          });
          return;
        }

        setStatus({
          type: "success",
          message: result.message ?? "Şifre güncellendi. Şimdi giriş yapabilirsin.",
        });
      } catch {
        setStatus({
          type: "error",
          message: "Ba?lant? kurulurken bir sorun olu?tu.",
        });
      }
    });
  }

  return (
    <section className="rounded-xl border border-border bg-background p-6 sm:p-8">
      <div className="space-y-3">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-muted-foreground">
          Yeni şifre
        </p>
        <h1 className="font-serif text-[2.2rem] font-semibold leading-[0.95] md:text-[2.7rem]">
          Hesabının şifresini güncelle
        </h1>
        <p className="max-w-xl text-sm leading-7 text-muted-foreground md:text-base">
          {email
            ? `${email} için yeni şifreni belirle.`
            : "Bağlantın doğrulandıysa yeni şifreni kaydedebilirsin."}
        </p>
      </div>

      <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="space-y-2 text-sm">
            <span>Yeni şifre</span>
            <Input name="password" placeholder="Yeni şifreniz" required type="password" />
          </label>
          <label className="space-y-2 text-sm">
            <span>Şifre tekrarı</span>
            <Input
              name="confirmPassword"
              placeholder="Şifrenizi tekrar girin"
              required
              type="password"
            />
          </label>
        </div>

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

        <div className="flex flex-wrap gap-3">
          <Button disabled={isPending || status.type === "success"} size="lg" type="submit">
            {isPending ? "Kaydediliyor..." : "Şifreyi güncelle"}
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
