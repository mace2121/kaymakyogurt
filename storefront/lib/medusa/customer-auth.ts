import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { getMedusaBackendUrl } from "@/lib/medusa/client";
import type {
  StorefrontCustomer,
  StorefrontCustomerAddress,
  StorefrontCustomerOrder,
  StorefrontOrderAddress,
  StorefrontOrderLineItem,
  StorefrontOrderPaymentSummary,
  StorefrontCustomerPaymentPreferences,
  StorefrontReturnRequest,
  StorefrontReturnRequestPayload,
  StorefrontReturnRequestReply,
  StorefrontReturnRequestTypeOption,
} from "@/lib/medusa/types";

const MEDUSA_PUBLISHABLE_KEY =
  process.env.MEDUSA_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY;

export const CUSTOMER_AUTH_COOKIE_NAME = "ky_customer_token";

type MedusaRequestResult<T> = {
  ok: boolean;
  status: number;
  data: T | null;
  message?: string;
};

type MedusaAuthResponse = {
  token?: string;
  message?: string;
};

type MedusaCustomerResponse = {
  customer?: Record<string, unknown>;
  parent?: {
    addresses?: unknown[];
  };
  message?: string;
};

type MedusaOrdersResponse = {
  orders?: Array<Record<string, unknown>>;
  message?: string;
};

type MedusaReturnRequestRecord = Record<string, unknown>;

type MedusaReturnRequestsResponse = {
  requests?: MedusaReturnRequestRecord[];
  request?: MedusaReturnRequestRecord | null;
  typeOptions?: Array<Record<string, unknown>>;
  message?: string;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readString(value: unknown) {
  return typeof value === "string" ? value : undefined;
}

function readBoolean(value: unknown) {
  return typeof value === "boolean" ? value : false;
}

function readNumber(value: unknown) {
  return typeof value === "number" ? value : undefined;
}

function extractMetadata(value: unknown) {
  return isRecord(value) ? value : {};
}

function normalizeCustomerPaymentPreferences(
  metadata: unknown,
): StorefrontCustomerPaymentPreferences | undefined {
  const metadataRecord = extractMetadata(metadata);
  const paymentPreferences = extractMetadata(metadataRecord.payment_preferences);
  const preferredProviderId = readString(paymentPreferences.preferred_provider_id);
  const billingAddressId = readString(paymentPreferences.billing_address_id);

  if (!preferredProviderId && !billingAddressId) {
    return undefined;
  }

  return {
    preferredProviderId,
    billingAddressId,
  };
}

function buildHeaders(init?: RequestInit, token?: string) {
  const headers = new Headers(init?.headers);

  if (!headers.has("Content-Type") && init?.body) {
    headers.set("Content-Type", "application/json");
  }

  if (MEDUSA_PUBLISHABLE_KEY && !headers.has("x-publishable-api-key")) {
    headers.set("x-publishable-api-key", MEDUSA_PUBLISHABLE_KEY);
  }

  if (token && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  return headers;
}

async function medusaRequest<T>(
  path: string,
  init?: RequestInit,
  token?: string,
): Promise<MedusaRequestResult<T>> {
  const backendUrl = getMedusaBackendUrl();

  if (!backendUrl) {
    return {
      ok: false,
      status: 503,
      data: null,
      message: "Medusa backend bağlantısı tanımlı değil.",
    };
  }

  try {
    const response = await fetch(new URL(path, backendUrl), {
      ...init,
      cache: "no-store",
      headers: buildHeaders(init, token),
    });
    const raw = await response.text();
    const data = raw ? (JSON.parse(raw) as T) : null;

    if (!response.ok) {
      const errorData = data && isRecord(data) ? (data as Record<string, unknown>) : null;
      const message =
        errorData && typeof errorData.message === "string"
          ? errorData.message
          : "Medusa istegi basarisiz oldu.";

      return {
        ok: false,
        status: response.status,
        data,
        message,
      };
    }

    return {
      ok: true,
      status: response.status,
      data,
    };
  } catch {
    return {
      ok: false,
      status: 502,
      data: null,
      message: "Medusa servisine şu anda ulaşılamıyor.",
    };
  }
}

function normalizeCustomerAddress(raw: unknown): StorefrontCustomerAddress | null {
  if (!isRecord(raw)) {
    return null;
  }

  const id = readString(raw.id);

  if (!id) {
    return null;
  }

  const metadata = isRecord(raw.metadata) ? raw.metadata : undefined;
  const firstName = readString(raw.first_name) ?? "";
  const lastName = readString(raw.last_name) ?? "";
  const fallbackLabel = [firstName, lastName].filter(Boolean).join(" ").trim() || "Kayıtlı adres";

  return {
    id,
    label: readString(metadata?.label) ?? fallbackLabel,
    firstName,
    lastName,
    company: readString(raw.company),
    phone: readString(raw.phone),
    address1: readString(raw.address_1) ?? "",
    address2: readString(raw.address_2),
    city: readString(raw.city) ?? "",
    province: readString(raw.province),
    postalCode: readString(raw.postal_code),
    countryCode: readString(raw.country_code) ?? "tr",
    isDefaultShipping: readBoolean(raw.is_default_shipping),
    isDefaultBilling: readBoolean(raw.is_default_billing),
  };
}

export function extractCustomerAddresses(raw: unknown) {
  if (!Array.isArray(raw)) {
    return [];
  }

  return raw
    .map((address) => normalizeCustomerAddress(address))
    .filter((address): address is StorefrontCustomerAddress => Boolean(address));
}

export function normalizeCustomer(raw: unknown): StorefrontCustomer | null {
  if (!isRecord(raw)) {
    return null;
  }

  const id = readString(raw.id);
  const email = readString(raw.email);

  if (!id || !email) {
    return null;
  }

  const metadata = extractMetadata(raw.metadata);

  return {
    id,
    email,
    firstName: readString(raw.first_name) ?? "",
    lastName: readString(raw.last_name) ?? "",
    phone: readString(raw.phone),
    companyName: readString(raw.company_name),
    hasAccount: readBoolean(raw.has_account),
    addresses: extractCustomerAddresses(raw.addresses),
    paymentPreferences: normalizeCustomerPaymentPreferences(metadata),
    metadata,
  };
}

const orderStatusLabels: Record<string, string> = {
  pending: "Onay bekliyor",
  completed: "Tamamlandı",
  draft: "Taslak",
  archived: "Arşivlendi",
  canceled: "İptal edildi",
  requires_action: "İşlem gerekiyor",
};

function normalizeOrderAddress(raw: unknown): StorefrontOrderAddress | undefined {
  if (!isRecord(raw)) {
    return undefined;
  }

  return {
    firstName: readString(raw.firstName) ?? readString(raw.first_name),
    lastName: readString(raw.lastName) ?? readString(raw.last_name),
    company: readString(raw.company),
    phone: readString(raw.phone),
    address1: readString(raw.address1) ?? readString(raw.address_1),
    address2: readString(raw.address2) ?? readString(raw.address_2),
    city: readString(raw.city),
    province: readString(raw.province),
    postalCode: readString(raw.postalCode) ?? readString(raw.postal_code),
    countryCode: readString(raw.countryCode) ?? readString(raw.country_code),
  };
}

function normalizeOrderLineItem(raw: unknown): StorefrontOrderLineItem | null {
  if (!isRecord(raw)) {
    return null;
  }

  const id = readString(raw.id);

  if (!id) {
    return null;
  }

  return {
    id,
    title: readString(raw.title) ?? "Ürün",
    productSlug: readString(raw.productSlug) ?? readString(raw.product_handle),
    thumbnail: readString(raw.thumbnail),
    quantity: readNumber(raw.quantity) ?? 1,
    total: readNumber(raw.total) ?? 0,
  };
}

function normalizeOrderPaymentSummary(raw: unknown): StorefrontOrderPaymentSummary | undefined {
  if (!isRecord(raw)) {
    return undefined;
  }

  const providerLabel = readString(raw.providerLabel);
  const maskedCardNumber = readString(raw.maskedCardNumber);
  const cardHolderName = readString(raw.cardHolderName);
  const cardAssociation = readString(raw.cardAssociation);

  if (!providerLabel && !maskedCardNumber && !cardHolderName && !cardAssociation) {
    return undefined;
  }

  return {
    providerLabel,
    maskedCardNumber,
    cardHolderName,
    cardAssociation,
  };
}

function normalizeCustomerOrder(raw: unknown): StorefrontCustomerOrder | null {
  if (!isRecord(raw)) {
    return null;
  }

  const id = readString(raw.id);

  if (!id) {
    return null;
  }

  const status = readString(raw.status) ?? "pending";

  return {
    id,
    displayId:
      readString(raw.displayId) ??
      readString(raw.display_id) ??
      readString(raw.custom_display_id) ??
      id.slice(0, 8).toUpperCase(),
    status,
    statusLabel: orderStatusLabels[status] ?? status,
    total: readNumber(raw.total) ?? 0,
    currencyCode: (readString(raw.currencyCode) ?? readString(raw.currency_code) ?? "TRY").toUpperCase(),
    createdAt: readString(raw.createdAt) ?? readString(raw.created_at) ?? new Date().toISOString(),
    email: readString(raw.email),
    items: Array.isArray(raw.items)
      ? raw.items
          .map((item) => normalizeOrderLineItem(item))
          .filter((item): item is StorefrontOrderLineItem => Boolean(item))
      : [],
    shippingMethods: Array.isArray(raw.shippingMethods)
      ? raw.shippingMethods.filter((item): item is string => typeof item === "string")
      : [],
    shippingAddress: normalizeOrderAddress(raw.shippingAddress),
    billingAddress: normalizeOrderAddress(raw.billingAddress),
    paymentSummary: normalizeOrderPaymentSummary(raw.paymentSummary),
  };
}

function normalizeReturnRequestReply(raw: unknown): StorefrontReturnRequestReply | undefined {
  if (!isRecord(raw)) {
    return undefined;
  }

  const author = readString(raw.author);
  const body = readString(raw.body);
  const createdAt = readString(raw.createdAt);

  if (!author || !body || !createdAt) {
    return undefined;
  }

  return {
    author,
    body,
    createdAt,
  };
}

function normalizeReturnRequest(raw: unknown): StorefrontReturnRequest | null {
  if (!isRecord(raw)) {
    return null;
  }

  const id = readString(raw.id);
  const customerName = readString(raw.customerName);
  const customerEmail = readString(raw.customerEmail);
  const type = readString(raw.type);
  const typeLabel = readString(raw.typeLabel);
  const subject = readString(raw.subject);
  const message = readString(raw.message);
  const source = readString(raw.source);
  const status = readString(raw.status);
  const statusLabel = readString(raw.statusLabel);
  const createdAt = readString(raw.createdAt);

  if (
    !id ||
    !customerName ||
    !customerEmail ||
    !type ||
    !typeLabel ||
    !subject ||
    !message ||
    !source ||
    !status ||
    !statusLabel ||
    !createdAt
  ) {
    return null;
  }

  return {
    id,
    customerName,
    customerEmail,
    orderId: readString(raw.orderId),
    orderDisplayId: readString(raw.orderDisplayId),
    type,
    typeLabel,
    subject,
    message,
    source,
    status,
    statusLabel,
    createdAt,
    updatedAt: readString(raw.updatedAt),
    adminReply: normalizeReturnRequestReply(raw.adminReply),
  };
}

function normalizeReturnRequestTypeOption(raw: unknown): StorefrontReturnRequestTypeOption | null {
  if (!isRecord(raw)) {
    return null;
  }

  const value = readString(raw.value);
  const label = readString(raw.label);

  if (!value || !label) {
    return null;
  }

  return {
    value,
    label,
  };
}

export const getCustomerAuthToken = cache(async () => {
  const cookieStore = await cookies();
  return cookieStore.get(CUSTOMER_AUTH_COOKIE_NAME)?.value ?? null;
});

export const getCurrentCustomer = cache(async () => {
  const token = await getCustomerAuthToken();

  if (!token) {
    return null;
  }

  const response = await medusaRequest<MedusaCustomerResponse>("/store/customers/me", undefined, token);

  if (!response.ok) {
    return null;
  }

  return normalizeCustomer(response.data?.customer);
});

export const getCurrentCustomerOrders = cache(async () => {
  const token = await getCustomerAuthToken();

  if (!token) {
    return [];
  }

  const response = await medusaRequest<MedusaOrdersResponse>(
    "/store/storefront/customer-orders",
    undefined,
    token,
  );

  if (!response.ok || !Array.isArray(response.data?.orders)) {
    return [];
  }

  return response.data.orders
    .map((order) => normalizeCustomerOrder(order))
    .filter((order): order is StorefrontCustomerOrder => Boolean(order));
});

export async function getCurrentCustomerReturnRequests() {
  const token = await getCustomerAuthToken();

  if (!token) {
    return {
      requests: [] as StorefrontReturnRequest[],
      typeOptions: [] as StorefrontReturnRequestTypeOption[],
    };
  }

  const response = await medusaRequest<MedusaReturnRequestsResponse>(
    "/store/storefront/return-requests",
    undefined,
    token,
  );

  if (!response.ok) {
    return {
      requests: [] as StorefrontReturnRequest[],
      typeOptions: [] as StorefrontReturnRequestTypeOption[],
    };
  }

  return {
    requests:
      response.data?.requests
        ?.map((request) => normalizeReturnRequest(request))
        .filter((request): request is StorefrontReturnRequest => Boolean(request)) ?? [],
    typeOptions:
      response.data?.typeOptions
        ?.map((option) => normalizeReturnRequestTypeOption(option))
        .filter((option): option is StorefrontReturnRequestTypeOption => Boolean(option)) ?? [],
  };
}

export async function requireAuthenticatedCustomer(returnTo = "/hesabim") {
  const customer = await getCurrentCustomer();

  if (!customer) {
    redirect(`/giris?returnTo=${encodeURIComponent(returnTo)}`);
  }

  return customer;
}

export function getCustomerAuthCookieConfig(value: string, maxAge = 60 * 60 * 24 * 30) {
  return {
    name: CUSTOMER_AUTH_COOKIE_NAME,
    value,
    httpOnly: true,
    maxAge,
    path: "/",
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
  };
}

export async function loginCustomer(email: string, password: string) {
  return medusaRequest<MedusaAuthResponse>("/auth/customer/emailpass", {
    method: "POST",
    body: JSON.stringify({
      email,
      password,
    }),
  });
}

export async function registerCustomer(input: {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone?: string;
}) {
  const registerResponse = await medusaRequest<MedusaAuthResponse>(
    "/auth/customer/emailpass/register",
    {
      method: "POST",
      body: JSON.stringify({
        email: input.email,
        password: input.password,
      }),
    },
  );

  if (!registerResponse.ok || !registerResponse.data?.token) {
    return registerResponse;
  }

  const createCustomerResponse = await medusaRequest<MedusaCustomerResponse>(
    "/store/customers",
    {
      method: "POST",
      body: JSON.stringify({
        email: input.email,
        first_name: input.firstName,
        last_name: input.lastName,
        phone: input.phone || undefined,
      }),
    },
    registerResponse.data.token,
  );

  if (!createCustomerResponse.ok) {
    return {
      ok: false,
      status: createCustomerResponse.status,
      data: null,
      message: createCustomerResponse.message,
    };
  }

  return loginCustomer(input.email, input.password);
}

export async function updateAuthenticatedCustomerProfile(
  token: string,
  input: {
    firstName?: string;
    lastName?: string;
    phone?: string;
    companyName?: string;
    metadata?: Record<string, unknown>;
  },
) {
  const response = await medusaRequest<MedusaCustomerResponse>(
    "/store/customers/me",
    {
      method: "POST",
      body: JSON.stringify({
        first_name: input.firstName || undefined,
        last_name: input.lastName || undefined,
        phone: input.phone || undefined,
        company_name: input.companyName || undefined,
        metadata: input.metadata,
      }),
    },
    token,
  );

  return {
    ...response,
    customer: normalizeCustomer(response.data?.customer),
  };
}

export async function createAuthenticatedCustomerAddress(
  token: string,
  input: {
    label?: string;
    firstName: string;
    lastName: string;
    company?: string;
    phone?: string;
    address1: string;
    address2?: string;
    city: string;
    province?: string;
    postalCode?: string;
    countryCode: string;
    isDefaultShipping?: boolean;
    isDefaultBilling?: boolean;
  },
) {
  const response = await medusaRequest<MedusaCustomerResponse>(
    "/store/customers/me/addresses",
    {
      method: "POST",
      body: JSON.stringify({
        first_name: input.firstName,
        last_name: input.lastName,
        company: input.company || undefined,
        phone: input.phone || undefined,
        address_1: input.address1,
        address_2: input.address2 || undefined,
        city: input.city,
        province: input.province || undefined,
        postal_code: input.postalCode || undefined,
        country_code: input.countryCode,
        is_default_shipping: input.isDefaultShipping,
        is_default_billing: input.isDefaultBilling,
        metadata: input.label
          ? {
              label: input.label,
            }
          : undefined,
      }),
    },
    token,
  );

  return {
    ...response,
    addresses: extractCustomerAddresses(response.data?.customer?.addresses),
  };
}

export async function updateAuthenticatedCustomerAddress(
  token: string,
  addressId: string,
  input: {
    label?: string;
    firstName: string;
    lastName: string;
    company?: string;
    phone?: string;
    address1: string;
    address2?: string;
    city: string;
    province?: string;
    postalCode?: string;
    countryCode: string;
    isDefaultShipping?: boolean;
    isDefaultBilling?: boolean;
  },
) {
  const response = await medusaRequest<MedusaCustomerResponse>(
    `/store/customers/me/addresses/${addressId}`,
    {
      method: "POST",
      body: JSON.stringify({
        first_name: input.firstName,
        last_name: input.lastName,
        company: input.company || undefined,
        phone: input.phone || undefined,
        address_1: input.address1,
        address_2: input.address2 || undefined,
        city: input.city,
        province: input.province || undefined,
        postal_code: input.postalCode || undefined,
        country_code: input.countryCode,
        is_default_shipping: input.isDefaultShipping,
        is_default_billing: input.isDefaultBilling,
        metadata: input.label
          ? {
              label: input.label,
            }
          : undefined,
      }),
    },
    token,
  );

  if (!response.ok) {
    return {
      ...response,
      addresses: [] as StorefrontCustomerAddress[],
    };
  }

  const customerResponse = await medusaRequest<MedusaCustomerResponse>(
    "/store/customers/me",
    undefined,
    token,
  );

  return {
    ...response,
    addresses: extractCustomerAddresses(customerResponse.data?.customer?.addresses),
  };
}

export async function deleteAuthenticatedCustomerAddress(token: string, addressId: string) {
  const response = await medusaRequest<MedusaCustomerResponse>(
    `/store/customers/me/addresses/${addressId}`,
    {
      method: "DELETE",
    },
    token,
  );

  return {
    ...response,
    addresses: extractCustomerAddresses(response.data?.parent?.addresses),
  };
}

export async function attachCartToCustomer(token: string, cartId: string) {
  return medusaRequest<{ cart?: Record<string, unknown> }>(
    `/store/carts/${cartId}/customer`,
    {
      method: "POST",
      body: JSON.stringify({}),
    },
    token,
  );
}

export async function requestCustomerPasswordReset(email: string) {
  return medusaRequest<{ ok?: boolean; previewUrl?: string }>(
    "/store/storefront/auth/password-reset",
    {
      method: "POST",
      body: JSON.stringify({
        email,
      }),
    },
  );
}

export async function resetCustomerPassword(token: string, password: string) {
  return medusaRequest<{ success?: boolean }>(
    "/auth/customer/emailpass/update",
    {
      method: "POST",
      body: JSON.stringify({
        password,
      }),
    },
    token,
  );
}

export async function updateAuthenticatedCustomerPaymentPreferences(
  token: string,
  input: {
    preferredProviderId?: string;
    billingAddressId?: string;
  },
) {
  const currentCustomerResponse = await medusaRequest<MedusaCustomerResponse>(
    "/store/customers/me",
    undefined,
    token,
  );

  if (!currentCustomerResponse.ok) {
    return {
      ...currentCustomerResponse,
      customer: null,
    };
  }

  const currentMetadata = extractMetadata(currentCustomerResponse.data?.customer?.metadata);
  const nextPreferences: Record<string, string> = {};

  if (input.preferredProviderId) {
    nextPreferences.preferred_provider_id = input.preferredProviderId;
  }

  if (input.billingAddressId) {
    nextPreferences.billing_address_id = input.billingAddressId;
  }

  const nextMetadata = {
    ...currentMetadata,
    payment_preferences: nextPreferences,
  };

  const response = await updateAuthenticatedCustomerProfile(token, {
    metadata: nextMetadata,
  });

  return {
    ...response,
    customer: response.customer ?? null,
  };
}

export async function createAuthenticatedCustomerReturnRequest(
  token: string,
  input: StorefrontReturnRequestPayload,
) {
  const response = await medusaRequest<MedusaReturnRequestsResponse>(
    "/store/storefront/return-requests",
    {
      method: "POST",
      body: JSON.stringify({
        type: input.type,
        subject: input.subject,
        message: input.message,
        orderId: input.orderId || undefined,
      }),
    },
    token,
  );

  return {
    ...response,
    request: normalizeReturnRequest(response.data?.request),
  };
}

export async function updateAuthenticatedCustomerOrderPaymentSummary(
  token: string,
  orderId: string,
  input: {
    providerLabel?: string;
    maskedCardNumber?: string;
    cardHolderName?: string;
    cardAssociation?: string;
  },
) {
  return medusaRequest<{ ok?: boolean }>(
    "/store/storefront/customer-orders/payment-summary",
    {
      method: "POST",
      body: JSON.stringify({
        orderId,
        providerLabel: input.providerLabel,
        maskedCardNumber: input.maskedCardNumber,
        cardHolderName: input.cardHolderName,
        cardAssociation: input.cardAssociation,
      }),
    },
    token,
  );
}
