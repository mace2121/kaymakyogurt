import type { CartItem, CheckoutAddress } from "@/lib/types";
import { getMedusaBackendUrl } from "@/lib/medusa/client";
import { mapMedusaCart } from "@/lib/medusa/cart";

const MEDUSA_PUBLISHABLE_KEY =
  process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY;

type MedusaShippingOption = {
  id: string;
  name?: string | null;
  amount?: number | null;
  data?: Record<string, unknown> | null;
};

type MedusaRegion = {
  id: string;
};

type MedusaPaymentProvider = {
  id: string;
  is_enabled?: boolean;
};

export type StorefrontShippingOption = {
  id: string;
  name: string;
  amount: number;
  description?: string;
};

export type StorefrontPaymentProvider = {
  id: string;
  label: string;
  isEnabled: boolean;
  description?: string;
};

export type CheckoutPaymentCollection = {
  id: string;
};

export type CheckoutCompletionResult =
  | {
      type: "order";
      orderId: string;
    }
  | {
      type: "cart";
      errorMessage?: string;
      errorType?: string;
    };

export type IyzicoCardPayload = {
  cardHolderName: string;
  cardNumber: string;
  expireMonth: string;
  expireYear: string;
  cvc: string;
  identityNumber?: string;
};

export type IyzicoCheckoutPaymentPayload = {
  cartId: string;
  email: string;
  card: IyzicoCardPayload;
  shippingAddress: CheckoutAddress;
  billingAddress?: CheckoutAddress;
  items: CartItem[];
  subtotal: number;
  shippingAmount: number;
  total: number;
};

export type IyzicoCheckoutPaymentResult = {
  status: string;
  paymentId?: string;
  conversationId?: string;
  basketId?: string;
  price?: string;
  paidPrice?: string;
  authCode?: string;
  errorCode?: string;
  errorMessage?: string;
};

function getHeaders() {
  if (!MEDUSA_PUBLISHABLE_KEY) {
    throw new Error("Publishable key tanimli degil.");
  }

  return {
    "Content-Type": "application/json",
    "x-publishable-api-key": MEDUSA_PUBLISHABLE_KEY,
  };
}

function getRequestUrl(path: string) {
  const backendUrl = getMedusaBackendUrl();

  if (!backendUrl) {
    throw new Error("Medusa backend URL tanimli degil.");
  }

  return new URL(path, backendUrl).toString();
}

async function checkoutFetch<T>(path: string, init?: RequestInit) {
  const response = await fetch(getRequestUrl(path), {
    ...init,
    cache: "no-store",
    headers: {
      ...getHeaders(),
      ...init?.headers,
    },
  });

  if (!response.ok) {
    const rawError = await response.text().catch(() => "");
    const parsedError = rawError
      ? (() => {
          try {
            return JSON.parse(rawError) as { message?: string };
          } catch {
            return null;
          }
        })()
      : null;

    throw new Error(parsedError?.message ?? `Checkout istegi basarisiz oldu: ${response.status}`);
  }

  if (response.status === 204) {
    return null;
  }

  const raw = await response.text();

  if (!raw) {
    return null;
  }

  return JSON.parse(raw) as T;
}

export async function updateCheckoutCartAddress(
  cartId: string,
  payload: {
    email: string;
    shippingAddress: CheckoutAddress;
  },
) {
  const response = await checkoutFetch<{ cart?: unknown }>(`/store/carts/${cartId}`, {
    method: "POST",
    body: JSON.stringify({
      email: payload.email,
      shipping_address: {
        first_name: payload.shippingAddress.firstName,
        last_name: payload.shippingAddress.lastName,
        company: payload.shippingAddress.company || undefined,
        address_1: payload.shippingAddress.address1,
        address_2: payload.shippingAddress.address2 || undefined,
        city: payload.shippingAddress.city,
        postal_code: payload.shippingAddress.postalCode,
        country_code: payload.shippingAddress.countryCode,
        province: payload.shippingAddress.province || undefined,
        phone: payload.shippingAddress.phone,
      },
      billing_address: {
        first_name: payload.shippingAddress.firstName,
        last_name: payload.shippingAddress.lastName,
        company: payload.shippingAddress.company || undefined,
        address_1: payload.shippingAddress.address1,
        address_2: payload.shippingAddress.address2 || undefined,
        city: payload.shippingAddress.city,
        postal_code: payload.shippingAddress.postalCode,
        country_code: payload.shippingAddress.countryCode,
        province: payload.shippingAddress.province || undefined,
        phone: payload.shippingAddress.phone,
      },
    }),
  });

  return mapMedusaCart((response?.cart ?? null) as Parameters<typeof mapMedusaCart>[0]);
}

export async function listCheckoutShippingOptions(cartId: string) {
  const response = await checkoutFetch<{
    shipping_options?: MedusaShippingOption[];
  }>(`/store/shipping-options?cart_id=${encodeURIComponent(cartId)}`);

  return (response?.shipping_options ?? []).map((option) => ({
    id: option.id,
    name: option.name ?? "Teslimat secenegi",
    amount: option.amount ?? 0,
    description:
      option.data && typeof option.data.description === "string"
        ? option.data.description
        : undefined,
  })) as StorefrontShippingOption[];
}

export async function listCheckoutPaymentProviders(regionId: string) {
  const response = await checkoutFetch<{
    payment_providers?: MedusaPaymentProvider[];
  }>(`/store/payment-providers?region_id=${encodeURIComponent(regionId)}`);

  return (response?.payment_providers ?? []).map((provider) => ({
    id: provider.id,
    label:
      provider.id === "pp_system_default"
        ? "Sistem odeme altyapisi"
        : provider.id.replace(/^pp_/, "").replace(/_/g, " "),
    isEnabled: provider.is_enabled !== false,
  })) as StorefrontPaymentProvider[];
}

export async function listDefaultCheckoutPaymentProviders() {
  const response = await checkoutFetch<{
    regions?: MedusaRegion[];
  }>("/store/regions?limit=1");

  const defaultRegionId = response?.regions?.[0]?.id;

  if (!defaultRegionId) {
    return [] as StorefrontPaymentProvider[];
  }

  return listCheckoutPaymentProviders(defaultRegionId);
}

export async function addCheckoutShippingMethod(cartId: string, optionId: string) {
  await checkoutFetch<{ cart?: unknown }>(`/store/carts/${cartId}/shipping-methods`, {
    method: "POST",
    body: JSON.stringify({
      option_id: optionId,
    }),
  });
}

export async function createCheckoutPaymentCollection(
  cartId: string,
): Promise<CheckoutPaymentCollection> {
  const response = await checkoutFetch<{
    payment_collection?: {
      id?: string;
    };
  }>(`/store/payment-collections`, {
    method: "POST",
    body: JSON.stringify({
      cart_id: cartId,
    }),
  });

  const paymentCollectionId = response?.payment_collection?.id;

  if (!paymentCollectionId) {
    throw new Error("Odeme koleksiyonu olusturulamadi.");
  }

  return {
    id: paymentCollectionId,
  };
}

export async function createCheckoutPaymentSession(
  paymentCollectionId: string,
  providerId: string,
) {
  await checkoutFetch<{ payment_collection?: unknown }>(
    `/store/payment-collections/${paymentCollectionId}/payment-sessions`,
    {
      method: "POST",
      body: JSON.stringify({
        provider_id: providerId,
      }),
    },
  );
}

export async function processIyzicoCheckoutPayment(
  payload: IyzicoCheckoutPaymentPayload,
): Promise<IyzicoCheckoutPaymentResult> {
  const response = await checkoutFetch<{
    ok?: boolean;
    payment?: IyzicoCheckoutPaymentResult;
  }>("/store/storefront/payments/iyzico", {
    method: "POST",
    body: JSON.stringify(payload),
  });

  if (!response?.ok || !response.payment) {
    throw new Error("Iyzico kart odemesi basarisiz oldu.");
  }

  return response.payment;
}

export async function completeCheckoutCart(
  cartId: string,
): Promise<CheckoutCompletionResult> {
  const response = await checkoutFetch<{
    type?: string;
    order?: {
      id?: string;
    };
    error?: {
      message?: string;
      type?: string;
    };
  }>(`/store/carts/${cartId}/complete`, {
    method: "POST",
  });

  if (response?.type === "order" && response.order?.id) {
    return {
      type: "order",
      orderId: response.order.id,
    };
  }

  return {
    type: "cart",
    errorMessage: response?.error?.message,
    errorType: response?.error?.type,
  };
}
