"use client";

import { useMemo, useState, useTransition } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { StorefrontCustomerAddress } from "@/lib/medusa/types";
import { cn } from "@/lib/utils";

type AccountAddressManagerProps = {
  initialAddresses: StorefrontCustomerAddress[];
};

type FormStatus =
  | { type: "idle"; message: string }
  | { type: "success"; message: string }
  | { type: "error"; message: string };

type AddressFormState = {
  label: string;
  firstName: string;
  lastName: string;
  company: string;
  phone: string;
  address1: string;
  address2: string;
  city: string;
  province: string;
  postalCode: string;
  isDefaultShipping: boolean;
  isDefaultBilling: boolean;
};

function createEmptyFormState(): AddressFormState {
  return {
    label: "",
    firstName: "",
    lastName: "",
    company: "",
    phone: "",
    address1: "",
    address2: "",
    city: "",
    province: "",
    postalCode: "",
    isDefaultShipping: false,
    isDefaultBilling: false,
  };
}

function mapAddressToForm(address: StorefrontCustomerAddress): AddressFormState {
  return {
    label: address.label,
    firstName: address.firstName,
    lastName: address.lastName,
    company: address.company ?? "",
    phone: address.phone ?? "",
    address1: address.address1,
    address2: address.address2 ?? "",
    city: address.city,
    province: address.province ?? "",
    postalCode: address.postalCode ?? "",
    isDefaultShipping: address.isDefaultShipping,
    isDefaultBilling: address.isDefaultBilling,
  };
}

function formatAddress(address: StorefrontCustomerAddress) {
  return [address.address1, address.address2, address.city, address.province, address.postalCode]
    .filter(Boolean)
    .join(", ");
}

function AddressFields({
  form,
  onChange,
}: {
  form: AddressFormState;
  onChange: (patch: Partial<AddressFormState>) => void;
}) {
  return (
    <>
      <div className="grid gap-4 md:grid-cols-2">
        <label className="space-y-2 text-sm">
          <span>Adres başlığı</span>
          <Input
            value={form.label}
            onChange={(event) => onChange({ label: event.target.value })}
            placeholder="Ev, iş, ofis"
          />
        </label>
        <label className="space-y-2 text-sm">
          <span>Telefon</span>
          <Input
            value={form.phone}
            onChange={(event) => onChange({ phone: event.target.value })}
            placeholder="05xx xxx xx xx"
          />
        </label>
        <label className="space-y-2 text-sm">
          <span>Ad</span>
          <Input
            value={form.firstName}
            onChange={(event) => onChange({ firstName: event.target.value })}
            placeholder="Adınız"
            required
          />
        </label>
        <label className="space-y-2 text-sm">
          <span>Soyad</span>
          <Input
            value={form.lastName}
            onChange={(event) => onChange({ lastName: event.target.value })}
            placeholder="Soyadınız"
            required
          />
        </label>
        <label className="space-y-2 text-sm md:col-span-2">
          <span>Şirket veya bina</span>
          <Input
            value={form.company}
            onChange={(event) => onChange({ company: event.target.value })}
            placeholder="Varsa bina, site veya şirket bilgisi"
          />
        </label>
        <label className="space-y-2 text-sm md:col-span-2">
          <span>Adres satırı</span>
          <Input
            value={form.address1}
            onChange={(event) => onChange({ address1: event.target.value })}
            placeholder="Mahalle, sokak, apartman no"
            required
          />
        </label>
        <label className="space-y-2 text-sm md:col-span-2">
          <span>Adres satırı 2</span>
          <Input
            value={form.address2}
            onChange={(event) => onChange({ address2: event.target.value })}
            placeholder="Daire, kat, tarif"
          />
        </label>
        <label className="space-y-2 text-sm">
          <span>Şehir</span>
          <Input
            value={form.city}
            onChange={(event) => onChange({ city: event.target.value })}
            placeholder="Diyarbakır"
            required
          />
        </label>
        <label className="space-y-2 text-sm">
          <span>İlçe / bölge</span>
          <Input
            value={form.province}
            onChange={(event) => onChange({ province: event.target.value })}
            placeholder="Yenişehir"
          />
        </label>
        <label className="space-y-2 text-sm">
          <span>Posta kodu</span>
          <Input
            value={form.postalCode}
            onChange={(event) => onChange({ postalCode: event.target.value })}
            placeholder="21000"
          />
        </label>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <label className="flex items-start gap-3 rounded-xl border border-border bg-background px-4 py-4 text-sm leading-6">
          <input
            className="mt-1"
            type="checkbox"
            checked={form.isDefaultShipping}
            onChange={(event) => onChange({ isDefaultShipping: event.target.checked })}
          />
          <span>Bu adres varsayılan teslimat adresim olsun.</span>
        </label>
        <label className="flex items-start gap-3 rounded-xl border border-border bg-background px-4 py-4 text-sm leading-6">
          <input
            className="mt-1"
            type="checkbox"
            checked={form.isDefaultBilling}
            onChange={(event) => onChange({ isDefaultBilling: event.target.checked })}
          />
          <span>Bu adres varsayılan fatura adresim olsun.</span>
        </label>
      </div>
    </>
  );
}

export function AccountAddressManager({ initialAddresses }: AccountAddressManagerProps) {
  const [addresses, setAddresses] = useState(initialAddresses);
  const [status, setStatus] = useState<FormStatus>({ type: "idle", message: "" });
  const [isPending, startTransition] = useTransition();
  const [createForm, setCreateForm] = useState<AddressFormState>(createEmptyFormState());
  const [editingAddressId, setEditingAddressId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<AddressFormState>(createEmptyFormState());
  const defaultAddressCount = useMemo(
    () => addresses.filter((address) => address.isDefaultShipping || address.isDefaultBilling).length,
    [addresses],
  );

  function handleCreateSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    startTransition(async () => {
      setStatus({ type: "idle", message: "" });

      try {
        const response = await fetch("/api/account/addresses", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            ...createForm,
            countryCode: "tr",
          }),
        });
        const result = (await response.json().catch(() => null)) as
          | {
              ok?: boolean;
              message?: string;
              addresses?: StorefrontCustomerAddress[];
            }
          | null;

        if (!response.ok || !result?.ok || !result.addresses) {
          setStatus({
            type: "error",
            message: result?.message ?? "Adres kaydedilemedi.",
          });
          return;
        }

        setAddresses(result.addresses);
        setCreateForm(createEmptyFormState());
        setStatus({
          type: "success",
          message: "Adres başarıyla kaydedildi.",
        });
      } catch {
        setStatus({
          type: "error",
          message: "Adres kaydedilirken bir sorun oluştu.",
        });
      }
    });
  }

  function startEditing(address: StorefrontCustomerAddress) {
    setEditingAddressId(address.id);
    setEditForm(mapAddressToForm(address));
    setStatus({ type: "idle", message: "" });
  }

  function handleUpdate(addressId: string) {
    startTransition(async () => {
      setStatus({ type: "idle", message: "" });

      try {
        const response = await fetch(`/api/account/addresses/${addressId}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            ...editForm,
            countryCode: "tr",
          }),
        });
        const result = (await response.json().catch(() => null)) as
          | {
              ok?: boolean;
              message?: string;
              addresses?: StorefrontCustomerAddress[];
            }
          | null;

        if (!response.ok || !result?.ok || !result.addresses) {
          setStatus({
            type: "error",
            message: result?.message ?? "Adres güncellenemedi.",
          });
          return;
        }

        setAddresses(result.addresses);
        setEditingAddressId(null);
        setStatus({
          type: "success",
          message: "Adres güncellendi.",
        });
      } catch {
        setStatus({
          type: "error",
          message: "Adres güncellenirken bir sorun oluştu.",
        });
      }
    });
  }

  function handleDelete(addressId: string) {
    startTransition(async () => {
      setStatus({ type: "idle", message: "" });

      try {
        const response = await fetch(`/api/account/addresses/${addressId}`, {
          method: "DELETE",
        });
        const result = (await response.json().catch(() => null)) as
          | {
              ok?: boolean;
              message?: string;
              addresses?: StorefrontCustomerAddress[];
            }
          | null;

        if (!response.ok || !result?.ok || !result.addresses) {
          setStatus({
            type: "error",
            message: result?.message ?? "Adres silinemedi.",
          });
          return;
        }

        setAddresses(result.addresses);
        if (editingAddressId === addressId) {
          setEditingAddressId(null);
        }
        setStatus({
          type: "success",
          message: "Adres silindi.",
        });
      } catch {
        setStatus({
          type: "error",
          message: "Adres silinirken bir sorun oluştu.",
        });
      }
    });
  }

  return (
    <div className="space-y-4">
      <section className="grid gap-4 md:grid-cols-2">
        {addresses.length > 0 ? (
          addresses.map((address) => {
            const isEditing = editingAddressId === address.id;

            return (
              <article key={address.id} className="rounded-xl border border-border bg-background p-6">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-[0.24em] text-muted-foreground">
                      {address.label}
                    </p>
                    <h3 className="font-serif text-[1.7rem] font-semibold leading-none">
                      {[address.firstName, address.lastName].filter(Boolean).join(" ")}
                    </h3>
                  </div>

                  <div className="flex flex-wrap justify-end gap-2">
                    {address.isDefaultShipping ? (
                      <span className="rounded-xl border border-border bg-card px-3 py-1 text-xs font-semibold">
                        Varsayılan teslimat
                      </span>
                    ) : null}
                    {address.isDefaultBilling ? (
                      <span className="rounded-xl border border-border bg-card px-3 py-1 text-xs font-semibold">
                        Varsayılan fatura
                      </span>
                    ) : null}
                  </div>
                </div>

                {!isEditing ? (
                  <>
                    <p className="mt-4 whitespace-pre-line text-sm leading-7 text-muted-foreground md:text-base">
                      {address.phone ? `${address.phone}\n` : ""}
                      {formatAddress(address)}
                    </p>

                    {address.company ? (
                      <p className="mt-3 text-sm text-muted-foreground">{address.company}</p>
                    ) : null}

                    <div className="mt-5 flex flex-wrap gap-3">
                      <Button
                        disabled={isPending}
                        onClick={() => startEditing(address)}
                        size="lg"
                        variant="outline"
                      >
                        Adresi düzenle
                      </Button>
                      <Button
                        disabled={isPending}
                        onClick={() => handleDelete(address.id)}
                        size="lg"
                        variant="ghost"
                      >
                        Adresi sil
                      </Button>
                    </div>
                  </>
                ) : (
                  <div className="mt-5 space-y-4">
                    <AddressFields
                      form={editForm}
                      onChange={(patch) => setEditForm((current) => ({ ...current, ...patch }))}
                    />

                    <div className="flex flex-wrap gap-3">
                      <Button
                        disabled={isPending}
                        onClick={() => handleUpdate(address.id)}
                        size="lg"
                        type="button"
                      >
                        {isPending ? "Kaydediliyor..." : "Değişiklikleri kaydet"}
                      </Button>
                      <Button
                        disabled={isPending}
                        onClick={() => setEditingAddressId(null)}
                        size="lg"
                        type="button"
                        variant="outline"
                      >
                        Vazgeç
                      </Button>
                    </div>
                  </div>
                )}
              </article>
            );
          })
        ) : (
          <article className="rounded-xl border border-dashed border-border bg-card p-6 md:col-span-2">
            <h3 className="font-serif text-[1.8rem] font-semibold leading-none">Henüz adres yok</h3>
            <p className="mt-3 text-sm leading-7 text-muted-foreground md:text-base">
              Siparişlerini hızlı tamamlamak için ilk teslimat adresini ekleyebilirsin.
            </p>
          </article>
        )}
      </section>

      <section className="rounded-xl border border-border bg-card p-6">
        <div className="space-y-2">
          <h3 className="font-serif text-[1.75rem] font-semibold leading-none">Yeni adres ekle</h3>
          <p className="text-sm leading-7 text-muted-foreground md:text-base">
            Kayıtlı adres sayısı: {addresses.length}. Varsayılan adres sayısı: {defaultAddressCount}.
          </p>
        </div>

        <form className="mt-5 grid gap-4" onSubmit={handleCreateSubmit}>
          <AddressFields
            form={createForm}
            onChange={(patch) => setCreateForm((current) => ({ ...current, ...patch }))}
          />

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
            {isPending ? "Kaydediliyor..." : "Adresi kaydet"}
          </Button>
        </form>
      </section>
    </div>
  );
}
