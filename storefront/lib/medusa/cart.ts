import { products as fallbackProducts } from "@/lib/store-data";
import type { CartItem, CheckoutAddress, StorefrontCart } from "@/lib/types";

const MEDUSA_BACKEND_URL = process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL;
const MEDUSA_PUBLISHABLE_KEY = process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY;
const CART_STORAGE_KEY = "kaymakyogurt_cart_id";
const FALLBACK_CART_IMAGE = "/products/kahvalti.svg";
const fallbackProductMap = new Map(fallbackProducts.map((product) => [product.slug, product]));

type MedusaCartItem = {
  id: string;
  variant_id?: string | null;
  product_handle?: string | null;
  product_title?: string | null;
  title?: string | null;
  thumbnail?: string | null;
  unit_price?: number | null;
  quantity?: number | null;
};

type MedusaCart = {
  id: string;
  currency_code?: string | null;
  region_id?: string | null;
  email?: string | null;
  completed_at?: string | null;
  subtotal?: number | null;
  total?: number | null;
  items?: MedusaCartItem[] | null;
  shipping_address?: {
    first_name?: string | null;
    last_name?: string | null;
    company?: string | null;
    address_1?: string | null;
    address_2?: string | null;
    city?: string | null;
    postal_code?: string | null;
    country_code?: string | null;
    province?: string | null;
    phone?: string | null;
  } | null;
};

type MedusaCartResponse = {
  cart?: MedusaCart | null;
};

type MedusaDeleteLineItemResponse = {
  parent?: MedusaCart | null;
};

function hasBrowser() {
  return typeof window !== "undefined";
}

export function hasMedusaStoreCartSupport() {
  return Boolean(MEDUSA_BACKEND_URL && MEDUSA_PUBLISHABLE_KEY);
}

export function createEmptyStorefrontCart(): StorefrontCart {
  return {
    id: null,
    regionId: undefined,
    currencyCode: "try",
    email: undefined,
    shippingAddress: null,
    subtotal: 0,
    total: 0,
    itemCount: 0,
    items: [],
  };
}

function getCartUrl(path: string) {
  if (!MEDUSA_BACKEND_URL) {
    throw new Error("Medusa backend URL tanımlı değil.");
  }

  return new URL(path, MEDUSA_BACKEND_URL).toString();
}

async function medusaStoreCartFetch<T>(path: string, init?: RequestInit) {
  if (!MEDUSA_BACKEND_URL || !MEDUSA_PUBLISHABLE_KEY) {
    return null;
  }

  const response = await fetch(getCartUrl(path), {
    ...init,
    cache: "no-store",
    headers: {
      "Content-Type": "application/json",
      "x-publishable-api-key": MEDUSA_PUBLISHABLE_KEY,
      ...init?.headers,
    },
  });

  if (!response.ok) {
    throw new Error(`Medusa cart istegi basarisiz oldu: ${response.status}`);
  }

  return (await response.json()) as T;
}

export function getStoredCartId() {
  if (!hasBrowser()) {
    return null;
  }

  return window.localStorage.getItem(CART_STORAGE_KEY);
}

function setStoredCartId(cartId: string) {
  if (!hasBrowser()) {
    return;
  }

  window.localStorage.setItem(CART_STORAGE_KEY, cartId);
}

export function clearStoredCartId() {
  if (!hasBrowser()) {
    return;
  }

  window.localStorage.removeItem(CART_STORAGE_KEY);
}

function mapCartItem(item: MedusaCartItem): CartItem {
  const productSlug = item.product_handle ?? "";
  const fallbackProduct = fallbackProductMap.get(productSlug);

  return {
    id: item.id,
    cartId: undefined,
    variantId: item.variant_id ?? fallbackProduct?.variantId,
    slug: productSlug || fallbackProduct?.slug || item.id,
    name: item.product_title ?? item.title ?? fallbackProduct?.name ?? "Ürün",
    price: item.unit_price ?? fallbackProduct?.price ?? 0,
    image: item.thumbnail ?? fallbackProduct?.image ?? FALLBACK_CART_IMAGE,
    category: fallbackProduct?.category ?? "Ürün",
    quantity: item.quantity ?? 0,
  };
}

export function mapMedusaCart(cart: MedusaCart | null | undefined): StorefrontCart {
  if (!cart) {
    return createEmptyStorefrontCart();
  }

  const items = (cart.items ?? []).map((item) => mapCartItem(item));
  const itemCount = items.reduce((total, item) => total + item.quantity, 0);
  const shippingAddress: CheckoutAddress | null = cart.shipping_address
    ? {
        firstName: cart.shipping_address.first_name ?? "",
        lastName: cart.shipping_address.last_name ?? "",
        company: cart.shipping_address.company ?? "",
        address1: cart.shipping_address.address_1 ?? "",
        address2: cart.shipping_address.address_2 ?? "",
        city: cart.shipping_address.city ?? "",
        postalCode: cart.shipping_address.postal_code ?? "",
        countryCode: cart.shipping_address.country_code ?? "tr",
        province: cart.shipping_address.province ?? "",
        phone: cart.shipping_address.phone ?? "",
      }
    : null;

  return {
    id: cart.id,
    regionId: cart.region_id ?? undefined,
    currencyCode: cart.currency_code ?? "try",
    email: cart.email ?? undefined,
    shippingAddress,
    subtotal: cart.subtotal ?? 0,
    total: cart.total ?? cart.subtotal ?? 0,
    itemCount,
    items,
  };
}

export async function createStoreCart() {
  const response = await medusaStoreCartFetch<MedusaCartResponse>("/store/carts", {
    method: "POST",
    body: JSON.stringify({}),
  });

  const cart = mapMedusaCart(response?.cart);

  if (cart.id) {
    setStoredCartId(cart.id);
  }

  return cart;
}

export async function retrieveStoreCart(cartId: string) {
  const response = await medusaStoreCartFetch<MedusaCartResponse>(`/store/carts/${cartId}`);

  if (!response?.cart) {
    return null;
  }

  if (response.cart.completed_at) {
    clearStoredCartId();
    return null;
  }

  const cart = mapMedusaCart(response.cart);
  setStoredCartId(cart.id as string);

  return cart;
}

export async function createStoreCartLineItem(
  cartId: string,
  payload: { variantId: string; quantity: number },
) {
  const response = await medusaStoreCartFetch<MedusaCartResponse>(
    `/store/carts/${cartId}/line-items`,
    {
      method: "POST",
      body: JSON.stringify({
        variant_id: payload.variantId,
        quantity: payload.quantity,
      }),
    },
  );

  return mapMedusaCart(response?.cart);
}

export async function updateStoreCartLineItem(
  cartId: string,
  lineItemId: string,
  quantity: number,
) {
  const response = await medusaStoreCartFetch<MedusaCartResponse>(
    `/store/carts/${cartId}/line-items/${lineItemId}`,
    {
      method: "POST",
      body: JSON.stringify({ quantity }),
    },
  );

  return mapMedusaCart(response?.cart);
}

export async function deleteStoreCartLineItem(cartId: string, lineItemId: string) {
  const response = await medusaStoreCartFetch<MedusaDeleteLineItemResponse>(
    `/store/carts/${cartId}/line-items/${lineItemId}`,
    {
      method: "DELETE",
    },
  );

  return mapMedusaCart(response?.parent);
}
