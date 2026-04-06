"use client";

import { useState, useTransition } from "react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getStoredCartId } from "@/lib/medusa/cart";
import type { StorefrontSocialAuthButton } from "@/lib/medusa/types";
import { cn } from "@/lib/utils";

type AuthMode = "login" | "register";

type AuthFormProps = {
  defaultMode: AuthMode;
  returnTo: string;
  socialButtons: StorefrontSocialAuthButton[];
};

type FormStatus =
  | { type: "idle"; message: string }
  | { type: "success"; message: string }
  | { type: "error"; message: string };

export function AuthForm({ defaultMode, returnTo, socialButtons }: AuthFormProps) {
  const [mode, setMode] = useState<AuthMode>(defaultMode);
  const [status, setStatus] = useState<FormStatus>({ type: "idle", message: "" });
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const form = event.currentTarget;
    const formData = new FormData(form);
    const email = String(formData.get("email") ?? "").trim().toLowerCase();
    const password = String(formData.get("password") ?? "").trim();
    const confirmPassword = String(formData.get("confirmPassword") ?? "").trim();
    const cartId = getStoredCartId();

    if (!email || !password) {
      setStatus({
        type: "error",
        message: "E-posta ve şifre zorunludur.",
      });
      return;
    }

    if (mode === "register" && password !== confirmPassword) {
      setStatus({
        type: "error",
        message: "Şifre tekrar alanı eşleşmiyor.",
      });
      return;
    }

    startTransition(async () => {
      setStatus({ type: "idle", message: "" });

      const payload =
        mode === "register"
          ? {
              firstName: String(formData.get("firstName") ?? "").trim(),
              lastName: String(formData.get("lastName") ?? "").trim(),
              phone: String(formData.get("phone") ?? "").trim(),
              email,
              password,
              cartId: cartId ?? undefined,
            }
          : {
              email,
              password,
              cartId: cartId ?? undefined,
            };

      try {
        const response = await fetch(`/api/auth/${mode === "login" ? "login" : "register"}`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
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
              result?.message ??
              (mode === "login"
                ? "Giriş yapılamadı. Bilgilerini kontrol et."
                : "Hesap oluşturulamadı. Lütfen tekrar dene."),
          });
          return;
        }

        setStatus({
          type: "success",
          message:
            mode === "login"
              ? "Giriş başarılı. Yönlendiriliyorsun..."
              : "Hesap oluşturuldu. Yönlendiriliyorsun...",
        });
        window.location.assign(returnTo);
      } catch {
        setStatus({
          type: "error",
          message: "Bağlantı kurulurken bir sorun oluştu. Lütfen tekrar dene.",
        });
      }
    });
  }

  return (
    <section className="rounded-xl border border-border bg-background p-6 sm:p-8">
      <div className="flex justify-center">
        <div className="flex w-full max-w-sm gap-2 rounded-xl border border-border bg-card p-1">
          {[
            { id: "login", label: "Giriş yap" },
            { id: "register", label: "Hesap oluştur" },
          ].map((item) => (
            <button
              key={item.id}
              className={cn(
                "flex-1 rounded-xl px-4 py-2 text-sm font-semibold transition",
                mode === item.id ? "bg-foreground text-background" : "text-muted-foreground",
              )}
              onClick={() => {
                setMode(item.id as AuthMode);
                setStatus({ type: "idle", message: "" });
              }}
              type="button"
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <form className="mt-6 grid gap-4" onSubmit={handleSubmit}>
        {mode === "register" ? (
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="space-y-2 text-sm">
              <span>Ad</span>
              <Input name="firstName" placeholder="Adınız" required />
            </label>
            <label className="space-y-2 text-sm">
              <span>Soyad</span>
              <Input name="lastName" placeholder="Soyadınız" required />
            </label>
            <label className="space-y-2 text-sm sm:col-span-2">
              <span>Telefon</span>
              <Input name="phone" placeholder="05xx xxx xx xx" />
            </label>
          </div>
        ) : null}

        <label className="space-y-2 text-sm">
          <span>E-posta</span>
          <Input name="email" placeholder="ornek@mail.com" required type="email" />
        </label>

        {mode === "register" ? (
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="space-y-2 text-sm">
              <span>Şifre</span>
              <Input name="password" placeholder="Şifreniz" required type="password" />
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
        ) : (
          <div className="space-y-2">
            <label className="space-y-2 text-sm">
              <span>Şifre</span>
              <Input name="password" placeholder="Şifreniz" required type="password" />
            </label>
            <div className="flex justify-end">
              <Link
                className="text-sm text-muted-foreground transition hover:text-foreground"
                href={`/giris/sifremi-unuttum?returnTo=${encodeURIComponent(returnTo)}`}
              >
                Şifremi unuttum
              </Link>
            </div>
          </div>
        )}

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

        <Button disabled={isPending} size="lg" type="submit">
          {isPending
            ? "İşleniyor..."
            : mode === "login"
              ? "Giriş yap"
              : "Hesap oluştur"}
        </Button>

        <div className="grid gap-2">
          {socialButtons
            .filter((button) => button.enabled)
            .map((button) => (
              <Link
                key={button.provider}
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-border bg-background px-5 text-sm font-semibold text-foreground transition hover:bg-accent/50"
                href={button.href}
              >
                <span className="inline-flex size-6 items-center justify-center rounded-xl border border-border bg-card text-xs font-bold">
                  G
                </span>
                <span>{button.label}</span>
              </Link>
            ))}
        </div>
      </form>
    </section>
  );
}
