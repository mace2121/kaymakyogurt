"use client";

import { useMemo, useState, useTransition } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type {
  StorefrontCustomerOrder,
  StorefrontReturnRequest,
  StorefrontReturnRequestTypeOption,
} from "@/lib/medusa/types";
import { cn, formatDate } from "@/lib/utils";

type AccountReturnRequestsManagerProps = {
  initialRequests: StorefrontReturnRequest[];
  orders: StorefrontCustomerOrder[];
  typeOptions: StorefrontReturnRequestTypeOption[];
};

const DEFAULT_TYPE_OPTIONS: StorefrontReturnRequestTypeOption[] = [
  { value: "damaged_package", label: "Hasarlı paket" },
  { value: "missing_item", label: "Eksik ürün" },
  { value: "wrong_item", label: "Yanlış ürün" },
  { value: "return_request", label: "İade talebi" },
  { value: "delivery_issue", label: "Teslimat sorunu" },
  { value: "other", label: "Diğer" },
];

type FormStatus =
  | { type: "idle"; message: string }
  | { type: "success"; message: string }
  | { type: "error"; message: string };

type ReturnRequestFormState = {
  orderId: string;
  type: string;
  subject: string;
  message: string;
};

function createInitialFormState(typeOptions: StorefrontReturnRequestTypeOption[]): ReturnRequestFormState {
  return {
    orderId: "",
    type: typeOptions[0]?.value ?? "return_request",
    subject: "",
    message: "",
  };
}

function getStatusTone(status: string) {
  switch (status) {
    case "resolved":
    case "approved":
      return "border-emerald-200 bg-emerald-50 text-emerald-700";
    case "rejected":
      return "border-rose-200 bg-rose-50 text-rose-700";
    case "waiting_customer":
      return "border-amber-200 bg-amber-50 text-amber-700";
    default:
      return "border-border bg-card text-foreground";
  }
}

export function AccountReturnRequestsManager({
  initialRequests,
  orders,
  typeOptions,
}: AccountReturnRequestsManagerProps) {
  const resolvedTypeOptions = typeOptions.length > 0 ? typeOptions : DEFAULT_TYPE_OPTIONS;
  const [requests, setRequests] = useState(initialRequests);
  const [status, setStatus] = useState<FormStatus>({ type: "idle", message: "" });
  const [form, setForm] = useState<ReturnRequestFormState>(createInitialFormState(resolvedTypeOptions));
  const [isPending, startTransition] = useTransition();
  const orderOptions = useMemo(
    () =>
      orders.map((order) => ({
        value: order.id,
        label: `#${order.displayId} · ${order.statusLabel}`,
      })),
    [orders],
  );

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    startTransition(async () => {
      setStatus({ type: "idle", message: "" });

      try {
        const response = await fetch("/api/account/return-requests", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(form),
        });

        const result = (await response.json().catch(() => null)) as
          | {
              ok?: boolean;
              message?: string;
              request?: StorefrontReturnRequest;
            }
          | null;

        if (!response.ok || !result?.ok || !result.request) {
          setStatus({
            type: "error",
            message: result?.message ?? "Talep kaydedilemedi.",
          });
          return;
        }

        setRequests((current) => [result.request!, ...current]);
        setForm(createInitialFormState(resolvedTypeOptions));
        setStatus({
          type: "success",
          message: result.message ?? "Talebiniz alındı.",
        });
      } catch {
        setStatus({
          type: "error",
          message: "Talep gönderilirken bir sorun oluştu.",
        });
      }
    });
  }

  return (
    <div className="space-y-4">
      <section className="rounded-xl border border-border bg-background p-6 md:p-7">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-muted-foreground">
              Yeni bildirim
            </p>
            <h3 className="font-serif text-[1.9rem] font-semibold leading-none md:text-[2.15rem]">
              İade veya sorun talebi oluştur
            </h3>
            <p className="text-sm leading-7 text-muted-foreground md:text-base">
              Sipariş, teslimat veya ürün kalitesiyle ilgili yaşadığın durumu ekibimize ilet.
              Talep açıldıktan sonra durum bilgisi bu sayfada güncellenecek.
            </p>
          </div>

          <div className="rounded-xl border border-border bg-card px-4 py-3 text-sm leading-6 text-muted-foreground lg:max-w-xs">
            {orders.length > 0
              ? "İstersen talebini belirli bir siparişe bağlayabilirsin. Sipariş seçimi zorunlu değildir."
              : "Henüz sipariş kaydı görünmüyor. Genel bir teslimat veya ürün sorunu için yine de talep oluşturabilirsin."}
          </div>
        </div>

        <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
          <div className="grid gap-4 md:grid-cols-2">
            <label className="space-y-2 text-sm">
              <span>Sipariş</span>
              <select
                className="flex h-11 w-full rounded-xl border border-input bg-background px-4 text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-ring"
                disabled={isPending}
                value={form.orderId}
                onChange={(event) => setForm((current) => ({ ...current, orderId: event.target.value }))}
              >
                <option value="">Genel bildirim</option>
                {orderOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-2 text-sm">
              <span>Talep türü</span>
              <select
                className="flex h-11 w-full rounded-xl border border-input bg-background px-4 text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-ring"
                disabled={isPending}
                value={form.type}
                onChange={(event) => setForm((current) => ({ ...current, type: event.target.value }))}
              >
                {resolvedTypeOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="space-y-2 text-sm">
            <span>Kısa başlık</span>
            <Input
              disabled={isPending}
              placeholder="Örn. Teslimatta hasarlı paket bildirimi"
              value={form.subject}
              onChange={(event) => setForm((current) => ({ ...current, subject: event.target.value }))}
            />
          </label>

          <label className="space-y-2 text-sm">
            <span>Açıklama</span>
            <Textarea
              disabled={isPending}
              placeholder="Yaşadığınız durumu, teslimat tarihini ve varsa önemli notları yazın."
              rows={6}
              value={form.message}
              onChange={(event) => setForm((current) => ({ ...current, message: event.target.value }))}
            />
          </label>

          {status.message ? (
            <p
              className={cn(
                "text-sm leading-6",
                status.type === "error" ? "text-rose-600" : "text-emerald-600",
              )}
            >
              {status.message}
            </p>
          ) : null}

          <div className="flex flex-wrap gap-3">
            <Button disabled={isPending} size="lg" type="submit">
              Talep oluştur
            </Button>
            <Button
              disabled={isPending}
              size="lg"
              type="button"
              variant="outline"
              onClick={() => {
                setForm(createInitialFormState(resolvedTypeOptions));
                setStatus({ type: "idle", message: "" });
              }}
            >
              Formu temizle
            </Button>
          </div>
        </form>
      </section>

      {requests.length > 0 ? (
        <section className="grid gap-4">
          {requests.map((request) => (
            <article key={request.id} className="rounded-xl border border-border bg-background p-6">
              <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-xs font-semibold uppercase tracking-[0.24em] text-muted-foreground">
                      {request.id}
                    </p>
                    <span
                      className={cn(
                        "rounded-xl border px-3 py-1 text-xs font-semibold",
                        getStatusTone(request.status),
                      )}
                    >
                      {request.statusLabel}
                    </span>
                    <span className="rounded-xl border border-border bg-card px-3 py-1 text-xs font-semibold">
                      {request.typeLabel}
                    </span>
                  </div>
                  <h3 className="font-serif text-[1.8rem] font-semibold leading-none">
                    {request.subject}
                  </h3>
                  <p className="text-sm leading-7 text-muted-foreground md:text-base">
                    {request.message}
                  </p>
                </div>

                <div className="space-y-2 md:max-w-xs md:text-right">
                  <p className="text-sm text-muted-foreground">{formatDate(request.createdAt)}</p>
                  {request.orderDisplayId ? (
                    <p className="text-sm text-muted-foreground">Sipariş no: #{request.orderDisplayId}</p>
                  ) : null}
                </div>
              </div>

              {request.adminReply ? (
                <div className="mt-5 rounded-xl border border-border bg-card p-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.24em] text-muted-foreground">
                    Destek yanıtı
                  </p>
                  <p className="mt-3 text-sm leading-7 text-foreground md:text-base">
                    {request.adminReply.body}
                  </p>
                  <p className="mt-3 text-xs text-muted-foreground">
                    {request.adminReply.author} · {formatDate(request.adminReply.createdAt)}
                  </p>
                </div>
              ) : null}
            </article>
          ))}
        </section>
      ) : (
        <article className="rounded-xl border border-dashed border-border bg-card p-6">
          <h3 className="font-serif text-[1.8rem] font-semibold leading-none">Henüz talep yok</h3>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-muted-foreground md:text-base">
            İlk iade veya sorun bildirimin burada listelenecek. Talep oluşturduğunda ekibimiz
            durumu inceleyip aynı alandan sana dönüş yapacak.
          </p>
        </article>
      )}
    </div>
  );
}
