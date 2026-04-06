"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

type ContactFormProps = {
  subjectOptions: string[];
  successMessage: string;
  title: string;
  description: string;
};

type FormStatus =
  | { type: "idle"; message: string }
  | { type: "success"; message: string }
  | { type: "error"; message: string };

export function ContactForm({
  subjectOptions,
  successMessage,
  title,
  description,
}: ContactFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState<FormStatus>({ type: "idle", message: "" });

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const form = event.currentTarget;
    const formData = new FormData(form);
    const payload = {
      name: String(formData.get("name") ?? ""),
      phone: String(formData.get("phone") ?? ""),
      email: String(formData.get("email") ?? ""),
      subject: String(formData.get("subject") ?? ""),
      orderNumber: String(formData.get("orderNumber") ?? ""),
      message: String(formData.get("message") ?? ""),
      source: "storefront-contact-page" as const,
    };

    setIsSubmitting(true);
    setStatus({ type: "idle", message: "" });

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const result = (await response.json()) as { ok?: boolean; message?: string };

      if (!response.ok || !result.ok) {
        setStatus({
          type: "error",
          message: result.message ?? "Mesaj gönderilemedi. Lütfen tekrar deneyin.",
        });
        return;
      }

      form.reset();
      setStatus({
        type: "success",
        message: successMessage,
      });
    } catch {
      setStatus({
        type: "error",
        message: "Bağlantı kurulamadı. Lütfen tekrar deneyin.",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="rounded-xl border border-border bg-background p-6 md:p-7">
      <div className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-muted-foreground">
          İletişim formu
        </p>
        <h2 className="font-serif text-[2rem] font-semibold leading-none md:text-[2.35rem]">
          {title}
        </h2>
        <p className="max-w-2xl text-sm leading-7 text-muted-foreground md:text-base">
          {description}
        </p>
      </div>

      <form className="mt-6 grid gap-4" onSubmit={handleSubmit}>
        <div className="grid gap-4 md:grid-cols-2">
          <label className="space-y-2 text-sm">
            <span>Ad soyad</span>
            <Input name="name" placeholder="Adınız soyadınız" required />
          </label>
          <label className="space-y-2 text-sm">
            <span>Telefon</span>
            <Input name="phone" placeholder="05xx xxx xx xx" required />
          </label>
          <label className="space-y-2 text-sm">
            <span>E-posta</span>
            <Input name="email" placeholder="ornek@mail.com" required type="email" />
          </label>
          <label className="space-y-2 text-sm">
            <span>Konu</span>
            <select
              className="flex h-10 w-full rounded-xl border border-border bg-background px-4 text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-ring"
              defaultValue=""
              name="subject"
              required
            >
              <option disabled value="">
                Konu seçin
              </option>
              {subjectOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>
        </div>

        <label className="space-y-2 text-sm">
          <span>Sipariş numarası</span>
          <Input name="orderNumber" placeholder="Varsa sipariş numaranız" />
        </label>

        <label className="space-y-2 text-sm">
          <span>Mesajınız</span>
          <Textarea
            name="message"
            placeholder="Talebinizi, ürün adını veya yaşadığınız durumu kısa ve net biçimde yazın."
            required
          />
        </label>

        <label className="flex items-start gap-3 rounded-xl border border-border bg-card px-4 py-4 text-sm leading-6 text-muted-foreground">
          <input className="mt-1" required type="checkbox" />
          <span>
            Paylaştığım bilgilerin destek talebimin değerlendirilmesi için kullanılmasını kabul
            ediyorum.
          </span>
        </label>

        {status.type !== "idle" ? (
          <div
            className={`rounded-xl border px-4 py-3 text-sm leading-6 ${
              status.type === "success"
                ? "border-border bg-card text-foreground"
                : "border-destructive/30 bg-destructive/5 text-destructive"
            }`}
          >
            {status.message}
          </div>
        ) : null}

        <Button disabled={isSubmitting} size="lg" type="submit">
          {isSubmitting ? "Gönderiliyor..." : "Mesajı gönder"}
        </Button>
      </form>
    </section>
  );
}
