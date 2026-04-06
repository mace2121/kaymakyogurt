"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

import { useCustomerSession } from "@/components/account/use-customer-session";
import { useCart } from "@/components/providers/cart-provider";
import { Button, buttonStyles } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { clearStoredCartId } from "@/lib/medusa/cart";
import {
  addCheckoutShippingMethod,
  completeCheckoutCart,
  createCheckoutPaymentCollection,
  createCheckoutPaymentSession,
  listCheckoutPaymentProviders,
  listCheckoutShippingOptions,
  processIyzicoCheckoutPayment,
  type IyzicoCardPayload,
  type StorefrontPaymentProvider,
  type StorefrontShippingOption,
  updateCheckoutCartAddress,
} from "@/lib/medusa/checkout";
import type {
  StorefrontCheckoutDisplaySettings,
  StorefrontContentPage,
  StorefrontCustomer,
  StorefrontIyzicoPublicSettings,
} from "@/lib/medusa/types";
import { formatPrice } from "@/lib/utils";

type CheckoutContentProps = {
  checkoutDisplaySettings: StorefrontCheckoutDisplaySettings;
  contentPage: StorefrontContentPage;
  initialCustomer: StorefrontCustomer | null;
  iyzicoSettings: StorefrontIyzicoPublicSettings;
};

type CheckoutFormState = {
  firstName: string;
  lastName: string;
  email: string;
  address1: string;
  address2: string;
  city: string;
  province: string;
  postalCode: string;
  phone: string;
};

type CheckoutMode = "customer" | "guest" | null;
type MessageType = "success" | "error" | null;

const defaultFormState: CheckoutFormState = {
  firstName: "",
  lastName: "",
  email: "",
  address1: "",
  address2: "",
  city: "Diyarbakir",
  province: "",
  postalCode: "21000",
  phone: "",
};

const defaultCardState: IyzicoCardPayload = {
  cardHolderName: "",
  cardNumber: "",
  expireMonth: "",
  expireYear: "",
  cvc: "",
  identityNumber: "",
};

function MessageText({
  message,
  type,
}: {
  message: string | null;
  type: MessageType;
}) {
  if (!message) return null;

  return (
    <p className={type === "error" ? "text-sm text-rose-600" : "text-sm text-emerald-600"}>
      {message}
    </p>
  );
}

function sanitizeNumber(value: string, maxLength: number) {
  return value.replace(/\D+/g, "").slice(0, maxLength);
}

function maskCardNumber(value: string) {
  const digits = sanitizeNumber(value, 19);
  const lastFour = digits.slice(-4);

  if (!lastFour) {
    return "";
  }

  return `**** **** **** ${lastFour}`;
}

function detectCardAssociation(value: string) {
  const digits = sanitizeNumber(value, 19);

  if (digits.startsWith("4")) {
    return "Visa";
  }

  if (/^5[1-5]/.test(digits) || /^2(2[2-9]|[3-6]|7[01]|720)/.test(digits)) {
    return "Mastercard";
  }

  if (/^3[47]/.test(digits)) {
    return "American Express";
  }

  return "Kredi kartı";
}

export function CheckoutContent({
  checkoutDisplaySettings,
  contentPage,
  initialCustomer,
  iyzicoSettings,
}: CheckoutContentProps) {
  const { cartId, email, items, regionId, refreshCart, shippingAddress, subtotal } = useCart();
  const { customer } = useCustomerSession(initialCustomer);

  const [form, setForm] = useState<CheckoutFormState>(defaultFormState);
  const [card, setCard] = useState<IyzicoCardPayload>(defaultCardState);
  const [shippingOptions, setShippingOptions] = useState<StorefrontShippingOption[]>([]);
  const [paymentProviders, setPaymentProviders] = useState<StorefrontPaymentProvider[]>([]);
  const [selectedShippingOptionId, setSelectedShippingOptionId] = useState("");
  const [selectedPaymentProvider, setSelectedPaymentProvider] = useState("");
  const [selectedAddressId, setSelectedAddressId] = useState("");
  const [checkoutMode, setCheckoutMode] = useState<CheckoutMode>(customer ? "customer" : null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [submitMessage, setSubmitMessage] = useState<string | null>(null);
  const [submitMessageType, setSubmitMessageType] = useState<MessageType>(null);
  const [isSavingAddress, setIsSavingAddress] = useState(false);
  const [isSubmittingOrder, setIsSubmittingOrder] = useState(false);
  const [completedOrderId, setCompletedOrderId] = useState<string | null>(null);

  const isAuthenticated = Boolean(customer);
  const customerAddresses = useMemo(() => customer?.addresses ?? [], [customer?.addresses]);
  const preferredAddress = useMemo(() => {
    if (!customer) return null;

    const preferredAddressId =
      customer.paymentPreferences?.billingAddressId ||
      customer.addresses.find((address) => address.isDefaultBilling)?.id;

    if (!preferredAddressId) return null;

    return customer.addresses.find((address) => address.id === preferredAddressId) ?? null;
  }, [customer]);

  const defaultCustomerAddress = useMemo(() => {
    if (!customerAddresses.length) return null;

    return (
      preferredAddress ??
      customerAddresses.find((address) => address.isDefaultShipping) ??
      customerAddresses.find((address) => address.isDefaultBilling) ??
      customerAddresses[0]
    );
  }, [customerAddresses, preferredAddress]);

  const customerName = useMemo(() => {
    if (!customer) return "";

    return [customer.firstName, customer.lastName].filter(Boolean).join(" ").trim();
  }, [customer]);

  const resolvedShippingOptions = useMemo(
    () =>
      shippingOptions.map((option) => {
        const override = checkoutDisplaySettings.shippingOptionOverrides.find(
          (item) => item.id === option.id,
        );

        return {
          ...option,
          name: override?.label || option.name,
          description: override?.description || option.description,
        };
      }),
    [checkoutDisplaySettings.shippingOptionOverrides, shippingOptions],
  );

  const resolvedPaymentProviders = useMemo(
    () =>
      paymentProviders.map((provider) => {
        const override = checkoutDisplaySettings.paymentProviderOverrides.find(
          (item) => item.id === provider.id,
        );
        const label = override?.label || provider.label;

        return {
          ...provider,
          label:
            iyzicoSettings.enabled && provider.id === iyzicoSettings.providerId
              ? iyzicoSettings.label || label
              : label,
          description: override?.description || provider.description,
        };
      }),
    [checkoutDisplaySettings.paymentProviderOverrides, iyzicoSettings, paymentProviders],
  );

  const selectedShippingOption =
    resolvedShippingOptions.find((option) => option.id === selectedShippingOptionId) ?? null;
  const shippingAmount = selectedShippingOption?.amount ?? 0;
  const total = subtotal + shippingAmount;
  const shouldShowCheckoutForm = isAuthenticated || checkoutMode === "guest";
  const shouldRenderCardForm =
    selectedPaymentProvider === iyzicoSettings.providerId || selectedPaymentProvider === "pp_system_default";
  const shouldUseIyzico = iyzicoSettings.enabled && shouldRenderCardForm;

  const accessAccountCard = contentPage.cards?.[0];
  const accessGuestCard = contentPage.cards?.[1];
  const addressSaveCard = contentPage.cards?.[2];
  const successCard = contentPage.cards?.[3];
  const guestBannerSection = contentPage.sections?.[0];
  const savedAddressesSection = contentPage.sections?.[1];
  const shippingSection = contentPage.sections?.[2];
  const paymentSection = contentPage.sections?.[3];
  const summarySection = contentPage.sections?.[4];
  const emptyCartSection = contentPage.sections?.[5];

  useEffect(() => {
    if (customer) {
      setCheckoutMode("customer");
    }
  }, [customer]);

  useEffect(() => {
    if (!customerAddresses.length) {
      setSelectedAddressId("");
      return;
    }

    setSelectedAddressId((current) =>
      current && customerAddresses.some((address) => address.id === current)
        ? current
        : (defaultCustomerAddress?.id ?? ""),
    );
  }, [customerAddresses, defaultCustomerAddress]);

  useEffect(() => {
    setForm({
      firstName:
        shippingAddress?.firstName ?? preferredAddress?.firstName ?? customer?.firstName ?? "",
      lastName:
        shippingAddress?.lastName ?? preferredAddress?.lastName ?? customer?.lastName ?? "",
      email: email ?? customer?.email ?? "",
      address1: shippingAddress?.address1 ?? preferredAddress?.address1 ?? "",
      address2: shippingAddress?.address2 ?? preferredAddress?.address2 ?? "",
      city: shippingAddress?.city ?? preferredAddress?.city ?? "Diyarbakir",
      province: shippingAddress?.province ?? preferredAddress?.province ?? "",
      postalCode: shippingAddress?.postalCode ?? preferredAddress?.postalCode ?? "21000",
      phone: shippingAddress?.phone ?? preferredAddress?.phone ?? customer?.phone ?? "",
    });
  }, [customer, email, preferredAddress, shippingAddress]);

  useEffect(() => {
    if (!selectedAddressId) return;

    const selectedAddress = customerAddresses.find((address) => address.id === selectedAddressId);
    if (!selectedAddress) return;

    setForm((current) => ({
      ...current,
      firstName: selectedAddress.firstName,
      lastName: selectedAddress.lastName,
      email: current.email || customer?.email || "",
      address1: selectedAddress.address1,
      address2: selectedAddress.address2 ?? "",
      city: selectedAddress.city,
      province: selectedAddress.province ?? "",
      postalCode: selectedAddress.postalCode ?? "",
      phone: selectedAddress.phone ?? customer?.phone ?? "",
    }));
  }, [customer?.email, customer?.phone, customerAddresses, selectedAddressId]);

  useEffect(() => {
    let isMounted = true;

    async function loadCheckoutData() {
      if (!cartId || !regionId) {
        setShippingOptions([]);
        setPaymentProviders([]);
        setSelectedShippingOptionId("");
        setSelectedPaymentProvider("");
        return;
      }

      setLoadError(null);

      try {
        const [nextShippingOptions, nextPaymentProviders] = await Promise.all([
          listCheckoutShippingOptions(cartId),
          listCheckoutPaymentProviders(regionId),
        ]);

        if (!isMounted) return;

        setShippingOptions(nextShippingOptions);
        setPaymentProviders(nextPaymentProviders);
        setSelectedShippingOptionId((current) => current || nextShippingOptions[0]?.id || "");
        setSelectedPaymentProvider((current) => {
          const preferredProviderId = customer?.paymentPreferences?.preferredProviderId;
          const iyzicoProviderExists = nextPaymentProviders.some(
            (provider) => provider.id === iyzicoSettings.providerId && provider.isEnabled,
          );

          if (
            preferredProviderId &&
            nextPaymentProviders.some(
              (provider) => provider.id === preferredProviderId && provider.isEnabled,
            )
          ) {
            return current || preferredProviderId;
          }

          if (iyzicoProviderExists) {
            return current || iyzicoSettings.providerId;
          }

          return current || nextPaymentProviders.find((provider) => provider.isEnabled)?.id || "";
        });
      } catch (error) {
        if (!isMounted) return;

        setLoadError(
          error instanceof Error
            ? error.message
            : "Teslimat ve odeme ayarlari su an alinamadi.",
        );
      }
    }

    void loadCheckoutData();

    return () => {
      isMounted = false;
    };
  }, [cartId, customer, iyzicoSettings.providerId, regionId, shippingAddress]);

  async function persistCheckoutAddress() {
    if (!cartId) {
      throw new Error("Odeme icin aktif bir sepet bulunamadi.");
    }

    await updateCheckoutCartAddress(cartId, {
      email: form.email,
      shippingAddress: {
        firstName: form.firstName,
        lastName: form.lastName,
        address1: form.address1,
        address2: form.address2,
        city: form.city,
        province: form.province,
        postalCode: form.postalCode,
        countryCode: "tr",
        phone: form.phone,
      },
    });

    await refreshCart();
  }

  async function handleAddressSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!cartId) {
      setSubmitMessageType("error");
      setSubmitMessage("Odeme icin aktif bir sepet bulunamadi.");
      return;
    }

    setIsSavingAddress(true);
    setSubmitMessage(null);
    setSubmitMessageType(null);

    try {
      await persistCheckoutAddress();
      setSubmitMessageType("success");
      setSubmitMessage("Teslimat bilgileri sepete kaydedildi.");
    } catch (error) {
      setSubmitMessageType("error");
      setSubmitMessage(
        error instanceof Error && error.message
          ? error.message
          : "Teslimat bilgileri kaydedilirken bir sorun olustu.",
      );
    } finally {
      setIsSavingAddress(false);
    }
  }

  async function handleCompleteOrder() {
    if (!cartId) {
      setSubmitMessageType("error");
      setSubmitMessage("Odeme icin aktif bir sepet bulunamadi.");
      return;
    }

    if (!selectedShippingOptionId) {
      setSubmitMessageType("error");
      setSubmitMessage("Devam etmek icin bir teslimat secenegi sec.");
      return;
    }

    if (!selectedPaymentProvider) {
      setSubmitMessageType("error");
      setSubmitMessage("Devam etmek icin bir odeme yontemi sec.");
      return;
    }

    if (shouldRenderCardForm && !iyzicoSettings.enabled) {
      setSubmitMessageType("error");
      setSubmitMessage("Kredi kartı ayarları henüz aktif değil. Lütfen yönetici ayarlarını kontrol edin.");
      return;
    }

    setIsSubmittingOrder(true);
    setSubmitMessage(null);
    setSubmitMessageType(null);

    try {
      await persistCheckoutAddress();
      await addCheckoutShippingMethod(cartId, selectedShippingOptionId);

      if (shouldUseIyzico) {
        await processIyzicoCheckoutPayment({
          cartId,
          email: form.email,
          card,
          shippingAddress: {
            firstName: form.firstName,
            lastName: form.lastName,
            address1: form.address1,
            address2: form.address2,
            city: form.city,
            province: form.province,
            postalCode: form.postalCode,
            countryCode: "tr",
            phone: form.phone,
          },
          billingAddress: {
            firstName: form.firstName,
            lastName: form.lastName,
            address1: form.address1,
            address2: form.address2,
            city: form.city,
            province: form.province,
            postalCode: form.postalCode,
            countryCode: "tr",
            phone: form.phone,
          },
          items,
          subtotal,
          shippingAmount,
          total,
        });
      }

      const paymentCollection = await createCheckoutPaymentCollection(cartId);
      await createCheckoutPaymentSession(paymentCollection.id, selectedPaymentProvider);

      const completion = await completeCheckoutCart(cartId);

      if (completion.type === "order") {
        if (shouldUseIyzico && customer) {
          await fetch("/api/account/orders/payment-summary", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              orderId: completion.orderId,
              providerLabel: iyzicoSettings.label || "Kredi kartı",
              maskedCardNumber: maskCardNumber(card.cardNumber),
              cardHolderName: card.cardHolderName.trim() || undefined,
              cardAssociation: detectCardAssociation(card.cardNumber),
            }),
          }).catch(() => null);
        }

        setCompletedOrderId(completion.orderId);
        clearStoredCartId();
        await refreshCart();
        return;
      }

      setSubmitMessageType("error");
      setSubmitMessage(completion.errorMessage ?? "Siparis tamamlanamadi.");
    } catch (error) {
      setSubmitMessageType("error");
      setSubmitMessage(
        error instanceof Error && error.message
          ? error.message
          : "Siparis tamamlanirken bir sorun olustu.",
      );
    } finally {
      setIsSubmittingOrder(false);
    }
  }

  if (completedOrderId) {
    const successDescription = (
      successCard?.description ??
      "Siparis numaran {{orderId}}. Ekip urunlerini hazirlayip kisa sure icinde teslimat surecine alacak."
    ).replace("{{orderId}}", completedOrderId);

    return (
      <section className="rounded-xl border border-border bg-card px-6 py-16 text-center">
        <div className="mx-auto max-w-2xl space-y-5">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-muted-foreground">
            {successCard?.meta ?? "Siparis tamamlandi"}
          </p>
          <h1 className="font-serif text-[2.1rem] font-semibold leading-[0.94] md:text-[2.8rem]">
            {successCard?.title ?? "Siparisiniz basariyla alindi"}
          </h1>
          <p className="text-sm leading-7 text-muted-foreground md:text-base">
            {successDescription}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link className={buttonStyles({})} href="/urunler">
              Alisverise devam et
            </Link>
            <Link className={buttonStyles({ className: "w-auto", variant: "outline" })} href="/">
              Ana sayfaya don
            </Link>
          </div>
        </div>
      </section>
    );
  }

  if (items.length === 0) {
    return (
      <section className="rounded-xl border border-dashed border-border bg-card px-6 py-16 text-center">
        <div className="mx-auto max-w-md space-y-4">
          <h1 className="font-serif text-[2rem] font-semibold leading-[0.95] md:text-[2.45rem]">
            {emptyCartSection?.title ?? "Odeme icin sepette urun olmali"}
          </h1>
          <p className="text-sm leading-7 text-muted-foreground md:text-base">
            {emptyCartSection?.paragraphs?.[0] ??
              "Gercek teslimat ve odeme akisina gecmek icin once sepete urun eklemen gerekiyor."}
          </p>
          <Link className={buttonStyles({})} href="/urunler">
            Urunlere don
          </Link>
        </div>
      </section>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_0.78fr]">
      <section className="space-y-6 rounded-xl border border-border bg-background p-6 md:p-8">
        {!shouldShowCheckoutForm ? (
          <div className="space-y-6">
            <div className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-muted-foreground">
                {contentPage.eyebrow}
              </p>
              <h1 className="font-serif text-4xl font-semibold leading-[0.94] md:text-[3rem]">
                {contentPage.title}
              </h1>
              <p className="max-w-2xl text-sm leading-7 text-muted-foreground md:text-base">
                {contentPage.description}
              </p>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <article className="rounded-xl border border-border bg-card p-5">
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-muted-foreground">
                  {accessAccountCard?.meta ?? "Musteri hesabi"}
                </p>
                <h2 className="mt-3 font-serif text-[2rem] font-semibold leading-none">
                  {accessAccountCard?.title ?? "Giris yap"}
                </h2>
                <p className="mt-3 text-sm leading-7 text-muted-foreground">
                  {accessAccountCard?.description ??
                    "Kayitli adreslerini, siparislerini ve yorumlarini tek hesapta yonet."}
                </p>
                <Link
                  className={buttonStyles({ className: "mt-5 w-full", size: "lg" })}
                  href="/giris?returnTo=%2Fodeme"
                >
                  Giris yap
                </Link>
                <Link
                  className={buttonStyles({
                    className: "mt-3 w-full",
                    size: "lg",
                    variant: "outline",
                  })}
                  href="/giris?mode=register&returnTo=%2Fodeme"
                >
                  Kayit ol
                </Link>
              </article>

              <article className="rounded-xl border border-border bg-card p-5">
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-muted-foreground">
                  {accessGuestCard?.meta ?? "Misafir odeme"}
                </p>
                <h2 className="mt-3 font-serif text-[2rem] font-semibold leading-none">
                  {accessGuestCard?.title ?? "Misafir olarak devam et"}
                </h2>
                <p className="mt-3 text-sm leading-7 text-muted-foreground">
                  {accessGuestCard?.description ??
                    "Hesap acmadan teslimat ve odeme bilgilerini girerek siparisini tamamla."}
                </p>
                <Button
                  className="mt-5 w-full"
                  onClick={() => setCheckoutMode("guest")}
                  size="lg"
                  type="button"
                >
                  Misafir devam et
                </Button>
              </article>
            </div>
          </div>
        ) : (
          <>
            <div className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-muted-foreground">
                {contentPage.eyebrow}
              </p>
              <h1 className="font-serif text-4xl font-semibold leading-[0.94] md:text-[3rem]">
                {contentPage.title}
              </h1>
              <p className="max-w-2xl text-sm leading-7 text-muted-foreground md:text-base">
                {isAuthenticated
                  ? `Giris yapildi${customerName ? `: ${customerName}` : ""}. ${contentPage.description}`
                  : "Misafir odeme modundasin. Dilersen siparis vermeden once giris yapabilirsin."}
              </p>
            </div>

            {!isAuthenticated ? (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card p-4">
                <div className="space-y-1">
                  <p className="text-sm font-medium">
                    {guestBannerSection?.title ?? "Misafir olarak devam ediyorsun"}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {guestBannerSection?.paragraphs?.[0] ??
                      "Siparisini hesap olmadan tamamlayabilirsin. Dilersen giris yaparak devam et."}
                  </p>
                </div>
                <Link
                  className={buttonStyles({ size: "lg", variant: "outline" })}
                  href="/giris?returnTo=%2Fodeme"
                >
                  Giris yap
                </Link>
              </div>
            ) : null}

            {isAuthenticated && customerAddresses.length > 0 ? (
              <div className="space-y-3 rounded-xl border border-border bg-card p-5">
                <div className="space-y-1">
                  <p className="text-xs font-semibold uppercase tracking-[0.24em] text-muted-foreground">
                    {savedAddressesSection?.title ?? "Kayitli adresler"}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {savedAddressesSection?.paragraphs?.[0] ??
                      "Varsayilan veya kayitli adreslerinden birini secebilir, sonra alanlari elle duzenleyebilirsin."}
                  </p>
                </div>

                <div className="grid gap-3">
                  {customerAddresses.map((address) => (
                    <label
                      key={address.id}
                      className="flex items-start justify-between gap-4 rounded-xl border border-border bg-background px-4 py-4 text-sm"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-medium">{address.label}</p>
                          {address.isDefaultShipping ? (
                            <span className="rounded-xl border border-border bg-card px-2.5 py-1 text-[11px] font-semibold">
                              Varsayilan teslimat
                            </span>
                          ) : null}
                          {address.isDefaultBilling ? (
                            <span className="rounded-xl border border-border bg-card px-2.5 py-1 text-[11px] font-semibold">
                              Varsayilan fatura
                            </span>
                          ) : null}
                        </div>
                        <p className="text-muted-foreground">
                          {[address.address1, address.city, address.province]
                            .filter(Boolean)
                            .join(", ")}
                        </p>
                      </div>
                      <input
                        checked={selectedAddressId === address.id}
                        name="saved_address"
                        onChange={() => setSelectedAddressId(address.id)}
                        type="radio"
                      />
                    </label>
                  ))}
                </div>
              </div>
            ) : null}

            <form className="space-y-6" onSubmit={handleAddressSubmit}>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="space-y-2 text-sm">
                  <span>Ad</span>
                  <Input
                    value={form.firstName}
                    onChange={(event) =>
                      setForm((current) => ({ ...current, firstName: event.target.value }))
                    }
                    placeholder="Adiniz"
                    required
                  />
                </label>
                <label className="space-y-2 text-sm">
                  <span>Soyad</span>
                  <Input
                    value={form.lastName}
                    onChange={(event) =>
                      setForm((current) => ({ ...current, lastName: event.target.value }))
                    }
                    placeholder="Soyadiniz"
                    required
                  />
                </label>
                <label className="space-y-2 text-sm sm:col-span-2">
                  <span>E-posta</span>
                  <Input
                    value={form.email}
                    onChange={(event) =>
                      setForm((current) => ({ ...current, email: event.target.value }))
                    }
                    placeholder="ornek@mail.com"
                    required
                    type="email"
                  />
                </label>
                <label className="space-y-2 text-sm sm:col-span-2">
                  <span>Adres</span>
                  <Input
                    value={form.address1}
                    onChange={(event) =>
                      setForm((current) => ({ ...current, address1: event.target.value }))
                    }
                    placeholder="Mahalle, sokak, apartman no"
                    required
                  />
                </label>
                <label className="space-y-2 text-sm sm:col-span-2">
                  <span>Adres satiri 2</span>
                  <Input
                    value={form.address2}
                    onChange={(event) =>
                      setForm((current) => ({ ...current, address2: event.target.value }))
                    }
                    placeholder="Kat, daire, ek not"
                  />
                </label>
                <label className="space-y-2 text-sm">
                  <span>Il</span>
                  <Input
                    value={form.city}
                    onChange={(event) =>
                      setForm((current) => ({ ...current, city: event.target.value }))
                    }
                    placeholder="Diyarbakir"
                    required
                  />
                </label>
                <label className="space-y-2 text-sm">
                  <span>Ilce / Bolge</span>
                  <Input
                    value={form.province}
                    onChange={(event) =>
                      setForm((current) => ({ ...current, province: event.target.value }))
                    }
                    placeholder="Yenisehir"
                  />
                </label>
                <label className="space-y-2 text-sm">
                  <span>Posta kodu</span>
                  <Input
                    value={form.postalCode}
                    onChange={(event) =>
                      setForm((current) => ({ ...current, postalCode: event.target.value }))
                    }
                    placeholder="21000"
                    required
                  />
                </label>
                <label className="space-y-2 text-sm">
                  <span>Telefon</span>
                  <Input
                    value={form.phone}
                    onChange={(event) =>
                      setForm((current) => ({ ...current, phone: event.target.value }))
                    }
                    placeholder="05xx xxx xx xx"
                    required
                  />
                </label>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card p-4">
                <div className="space-y-1">
                  <p className="text-sm font-medium">
                    {addressSaveCard?.title ?? "Teslimat bilgilerini sepete kaydet"}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {addressSaveCard?.description ??
                      "Adres kaydedildikten sonra uygun kargo secenekleri Medusa tarafinda hesaplanir."}
                  </p>
                </div>
                <Button disabled={isSavingAddress || isSubmittingOrder} type="submit">
                  {isSavingAddress ? "Kaydediliyor..." : "Bilgileri kaydet"}
                </Button>
              </div>

              <MessageText message={submitMessage} type={submitMessageType} />
            </form>


            {loadError ? <p className="text-sm text-rose-600">{loadError}</p> : null}
          </>
        )}
      </section>

      <aside className="space-y-4 rounded-xl border border-border bg-background p-6">
        {shouldShowCheckoutForm ? (
          <>
            <div className="space-y-3 rounded-xl border border-border bg-card p-5">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-muted-foreground">
                {shippingSection?.title ?? "Teslimat secenekleri"}
              </p>

              {resolvedShippingOptions.length > 0 ? (
                resolvedShippingOptions.map((option) => (
                  <label
                    key={option.id}
                    className="flex items-center justify-between rounded-xl border border-border bg-background px-4 py-3 text-sm"
                  >
                    <div className="space-y-1">
                      <p className="font-medium">{option.name}</p>
                      {option.description ? (
                        <p className="text-xs text-muted-foreground">{option.description}</p>
                      ) : null}
                      <p className="text-xs text-muted-foreground">{formatPrice(option.amount)}</p>
                    </div>
                    <input
                      checked={selectedShippingOptionId === option.id}
                      name="shipping_option"
                      onChange={() => setSelectedShippingOptionId(option.id)}
                      type="radio"
                    />
                  </label>
                ))
              ) : (
                <div className="rounded-xl border border-dashed border-border bg-background px-4 py-4 text-sm leading-6 text-muted-foreground">
                  {shippingSection?.paragraphs?.[0] ??
                    "Hen?z tan?ml? bir teslimat se?ene?i yok. Adres kayd? yap?ld?ktan sonra kargo se?enekleri burada listelenir."}
                </div>
              )}
            </div>

            <div className="space-y-3 rounded-xl border border-border bg-card p-5">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-muted-foreground">
                {paymentSection?.title ?? "Odeme yontemi"}
              </p>

              {resolvedPaymentProviders.length > 0 ? (
                <>
                  {resolvedPaymentProviders.map((provider) => (
                    <label
                      key={provider.id}
                      className="flex items-center justify-between rounded-xl border border-border bg-background px-4 py-3 text-sm"
                    >
                      <div className="space-y-1">
                        <p className="font-medium">{provider.label}</p>
                        {provider.description ? (
                          <p className="text-xs text-muted-foreground">{provider.description}</p>
                        ) : null}
                      </div>
                      <input
                        checked={selectedPaymentProvider === provider.id}
                        disabled={!provider.isEnabled}
                        name="payment_provider"
                        onChange={() => setSelectedPaymentProvider(provider.id)}
                        type="radio"
                      />
                    </label>
                  ))}

                  {shouldRenderCardForm ? (
                    <div className="space-y-4 rounded-xl border border-border bg-background p-4">
                      <div className="space-y-1">
                        <p className="text-sm font-medium">{iyzicoSettings.label}</p>
                        <p className="text-xs text-muted-foreground">
                          {iyzicoSettings.enabled
                            ? "Kart bilgileriniz iyzico altyapisi uzerinden islenecek."
                            : "Kart formu hazir. Odeme alinabilmesi icin iyzico ayarlarinin aktif olmasi gerekiyor."}
                        </p>
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2">
                        <label className="space-y-2 text-sm sm:col-span-2">
                          <span>Kart uzerindeki ad soyad</span>
                          <Input
                            autoComplete="cc-name"
                            value={card.cardHolderName}
                            onChange={(event) =>
                              setCard((current) => ({
                                ...current,
                                cardHolderName: event.target.value,
                              }))
                            }
                            placeholder="Ahmet Yilmaz"
                            required
                          />
                        </label>
                        <label className="space-y-2 text-sm sm:col-span-2">
                          <span>Kart numarasi</span>
                          <Input
                            autoComplete="cc-number"
                            inputMode="numeric"
                            value={card.cardNumber}
                            onChange={(event) =>
                              setCard((current) => ({
                                ...current,
                                cardNumber: sanitizeNumber(event.target.value, 19),
                              }))
                            }
                            placeholder="5528790000000008"
                            required
                          />
                        </label>
                        <label className="space-y-2 text-sm">
                          <span>Son kullanma ay</span>
                          <Input
                            autoComplete="cc-exp-month"
                            inputMode="numeric"
                            value={card.expireMonth}
                            onChange={(event) =>
                              setCard((current) => ({
                                ...current,
                                expireMonth: sanitizeNumber(event.target.value, 2),
                              }))
                            }
                            placeholder="12"
                            required
                          />
                        </label>
                        <label className="space-y-2 text-sm">
                          <span>Son kullanma yil</span>
                          <Input
                            autoComplete="cc-exp-year"
                            inputMode="numeric"
                            value={card.expireYear}
                            onChange={(event) =>
                              setCard((current) => ({
                                ...current,
                                expireYear: sanitizeNumber(event.target.value, 4),
                              }))
                            }
                            placeholder="2030"
                            required
                          />
                        </label>
                        <label className="space-y-2 text-sm">
                          <span>CVV</span>
                          <Input
                            autoComplete="cc-csc"
                            inputMode="numeric"
                            value={card.cvc}
                            onChange={(event) =>
                              setCard((current) => ({
                                ...current,
                                cvc: sanitizeNumber(event.target.value, 4),
                              }))
                            }
                            placeholder="123"
                            required
                          />
                        </label>
                        {iyzicoSettings.requireIdentityNumber ? (
                          <label className="space-y-2 text-sm">
                            <span>TC kimlik / vergi no</span>
                            <Input
                              inputMode="numeric"
                              value={card.identityNumber}
                              onChange={(event) =>
                                setCard((current) => ({
                                  ...current,
                                  identityNumber: sanitizeNumber(event.target.value, 11),
                                }))
                              }
                              placeholder="11111111111"
                              required
                            />
                          </label>
                        ) : null}
                      </div>
                    </div>
                  ) : null}
                </>
              ) : (
                <div className="rounded-xl border border-dashed border-border bg-background px-4 py-4 text-sm leading-6 text-muted-foreground">
                  {paymentSection?.paragraphs?.[0] ??
                    "Bu bolgede aktif bir odeme saglayicisi bulunmuyor. Medusa admin tarafinda saglayici baglandiginda odeme adimi buradan devam edecek."}
                </div>
              )}
            </div>

            {loadError ? <p className="text-sm text-rose-600">{loadError}</p> : null}
          </>
        ) : null}

        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-muted-foreground">
            {summarySection?.title ?? "Siparis ozeti"}
          </p>
          <h2 className="font-serif text-[1.95rem] font-semibold leading-none md:text-[2.2rem]">
            Son kontrol
          </h2>
        </div>

        <div className="space-y-3">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between rounded-xl border border-border bg-card px-4 py-3 text-sm"
            >
              <span className="max-w-[70%]">
                {item.name} x {item.quantity}
              </span>
              <strong>{formatPrice(item.price * item.quantity)}</strong>
            </div>
          ))}
        </div>

        <div className="space-y-3 rounded-xl border border-border bg-card p-5 text-sm">
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Ara toplam</span>
            <span>{formatPrice(subtotal)}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Teslimat</span>
            <span>
              {selectedShippingOption ? formatPrice(selectedShippingOption.amount) : "Henuz secilmedi"}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Odeme</span>
            <span>
              {selectedPaymentProvider
                ? resolvedPaymentProviders.find((provider) => provider.id === selectedPaymentProvider)
                  ?.label
                : "Henuz secilmedi"}
            </span>
          </div>
          <div className="flex items-center justify-between border-t border-border pt-3 text-base font-semibold">
            <span>Toplam</span>
            <span>{formatPrice(total)}</span>
          </div>
        </div>

        <Button
          className="w-full"
          disabled={
            !shouldShowCheckoutForm ||
            isSavingAddress ||
            isSubmittingOrder ||
            !selectedShippingOptionId ||
            !selectedPaymentProvider
          }
          onClick={handleCompleteOrder}
          size="lg"
          type="button"
        >
          {isSubmittingOrder ? "Siparis olusturuluyor..." : "Siparisi tamamla"}
        </Button>
        <Link
          className={buttonStyles({ className: "w-full", size: "lg", variant: "outline" })}
          href="/sepet"
        >
          Sepete geri don
        </Link>
      </aside>
    </div>
  );
}
