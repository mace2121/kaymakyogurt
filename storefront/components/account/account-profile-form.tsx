"use client";

import { useState, useTransition } from "react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { StorefrontCustomer } from "@/lib/medusa/types";
import { cn } from "@/lib/utils";

type AccountProfileFormProps = {
  customer: StorefrontCustomer;
};

type FormStatus =
  | { type: "idle"; message: string }
  | { type: "success"; message: string }
  | { type: "error"; message: string };

export function AccountProfileForm({ customer }: AccountProfileFormProps) {
  const [status, setStatus] = useState<FormStatus>({ type: "idle", message: "" });
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const form = event.currentTarget;
    const formData = new FormData(form);

    startTransition(async () => {
      setStatus({ type: "idle", message: "" });

      try {
        const response = await fetch("/api/account/profile", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            firstName: String(formData.get("firstName") ?? "").trim(),
            lastName: String(formData.get("lastName") ?? "").trim(),
            phone: String(formData.get("phone") ?? "").trim(),
            companyName: String(formData.get("companyName") ?? "").trim(),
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
            message: result?.message ?? "Profil bilgileri güncellenemedi.",
          });
          return;
        }

        setStatus({
          type: "success",
          message: "Profil bilgileri güncellendi.",
        });
      } catch {
        setStatus({
          type: "error",
          message: "Bağlantı kurulurken bir sorun oluştu.",
        });
      }
    });
  }

  return (
    <form className="mt-6" onSubmit={handleSubmit}>
      <div className="grid gap-4 md:grid-cols-2">
        <label className="space-y-2 text-sm">
          <span>Ad</span>
          <Input defaultValue={customer.firstName} name="firstName" placeholder="Adınız" />
        </label>
        <label className="space-y-2 text-sm">
          <span>Soyad</span>
          <Input defaultValue={customer.lastName} name="lastName" placeholder="Soyadınız" />
        </label>
        <label className="space-y-2 text-sm">
          <span>E-posta</span>
          <Input defaultValue={customer.email} disabled type="email" />
        </label>
        <label className="space-y-2 text-sm">
          <span>Telefon</span>
          <Input defaultValue={customer.phone ?? ""} name="phone" placeholder="05xx xxx xx xx" />
        </label>
        <label className="space-y-2 text-sm md:col-span-2">
          <span>Sirket veya fatura unvani</span>
          <Input
            defaultValue={customer.companyName ?? ""}
            name="companyName"
            placeholder="Varsa fatura unvani"
          />
        </label>
      </div>

      {status.type !== "idle" ? (
        <p
          className={cn(
            "mt-4 text-sm",
            status.type === "success" ? "text-emerald-600" : "text-rose-600",
          )}
        >
          {status.message}
        </p>
      ) : null}

      <div className="mt-6 flex flex-wrap gap-3">
        <Button disabled={isPending} size="lg" type="submit">
          {isPending ? "Kaydediliyor..." : "Bilgileri kaydet"}
        </Button>
        <Link
          className="inline-flex h-11 items-center justify-center rounded-xl border border-border bg-card px-5 text-sm font-medium text-foreground transition hover:bg-accent"
          href="/giris/sifremi-unuttum?returnTo=%2Fhesabim"
        >
          Şifre sıfırlama bağlantısı iste
        </Link>
      </div>
    </form>
  );
}
