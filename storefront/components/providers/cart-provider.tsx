"use client";

import { createContext, useContext, useEffect, useState } from "react";

import {
  clearStoredCartId,
  createEmptyStorefrontCart,
  createStoreCart,
  createStoreCartLineItem,
  deleteStoreCartLineItem,
  getStoredCartId,
  hasMedusaStoreCartSupport,
  retrieveStoreCart,
  updateStoreCartLineItem,
} from "@/lib/medusa/cart";
import type { CartItem, Product, StorefrontCart } from "@/lib/types";

type CartContextValue = {
  cartId: string | null;
  regionId?: string;
  email?: string;
  shippingAddress?: StorefrontCart["shippingAddress"];
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  total: number;
  isOpen: boolean;
  isLoading: boolean;
  error: string | null;
  openCart: () => void;
  closeCart: () => void;
  refreshCart: () => Promise<void>;
  addItem: (product: Product, quantity?: number) => Promise<void>;
  removeItem: (id: string) => Promise<void>;
  updateQuantity: (id: string, quantity: number) => Promise<void>;
  clearCart: () => Promise<void>;
};

const CartContext = createContext<CartContextValue | null>(null);

const EMPTY_CART_CONTEXT: CartContextValue = {
  cartId: null,
  regionId: undefined,
  email: undefined,
  shippingAddress: undefined,
  items: [],
  itemCount: 0,
  subtotal: 0,
  total: 0,
  isOpen: false,
  isLoading: false,
  error: null,
  openCart: () => undefined,
  closeCart: () => undefined,
  refreshCart: async () => undefined,
  addItem: async () => undefined,
  removeItem: async () => undefined,
  updateQuantity: async () => undefined,
  clearCart: async () => undefined,
};

function getFallbackCartState(items: CartItem[]): StorefrontCart {
  const subtotal = items.reduce((total, item) => total + item.price * item.quantity, 0);
  const itemCount = items.reduce((total, item) => total + item.quantity, 0);

  return {
    id: null,
    currencyCode: "try",
    subtotal,
    total: subtotal,
    itemCount,
    items,
  };
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [fallbackItems, setFallbackItems] = useState<CartItem[]>([]);
  const [cart, setCart] = useState<StorefrontCart>(createEmptyStorefrontCart());
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(hasMedusaStoreCartSupport());
  const [error, setError] = useState<string | null>(null);

  const isMedusaMode = hasMedusaStoreCartSupport();
  const fallbackCart = getFallbackCartState(fallbackItems);
  const activeCart = isMedusaMode ? cart : fallbackCart;

  useEffect(() => {
    if (!isMedusaMode) {
      setIsLoading(false);
      return;
    }

    let isMounted = true;

    async function initializeCart() {
      setIsLoading(true);
      setError(null);

      try {
        const storedCartId = getStoredCartId();
        const existingCart = storedCartId ? await retrieveStoreCart(storedCartId) : null;
        const nextCart = existingCart ?? (await createStoreCart());

        if (!isMounted) {
          return;
        }

        setCart(nextCart);
      } catch {
        clearStoredCartId();

        if (!isMounted) {
          return;
        }

        setCart(createEmptyStorefrontCart());
        setError("Sepet bağlantısı kurulurken bir sorun oluştu.");
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    void initializeCart();

    return () => {
      isMounted = false;
    };
  }, [isMedusaMode]);

  useEffect(() => {
    if (!isMedusaMode || !cart.id) {
      return;
    }

    void fetch("/api/account/cart", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        cartId: cart.id,
      }),
    }).catch(() => null);
  }, [cart.id, isMedusaMode]);

  async function ensureMedusaCart() {
    if (!isMedusaMode) {
      return null;
    }

    if (cart.id) {
      return cart.id;
    }

    const storedCartId = getStoredCartId();

    if (storedCartId) {
      const existingCart = await retrieveStoreCart(storedCartId);

      if (existingCart?.id) {
        setCart(existingCart);
        return existingCart.id;
      }
    }

    const nextCart = await createStoreCart();
    setCart(nextCart);

    return nextCart.id;
  }

  async function refreshCart() {
    if (!isMedusaMode) {
      return;
    }

    const storedCartId = getStoredCartId();

    if (!storedCartId) {
      const nextCart = await createStoreCart();
      setCart(nextCart);
      return;
    }

    const existingCart = await retrieveStoreCart(storedCartId);

    if (existingCart) {
      setCart(existingCart);
      return;
    }

    const nextCart = await createStoreCart();
    setCart(nextCart);
  }

  async function addItem(product: Product, quantity = 1) {
    if (!isMedusaMode || !product.variantId) {
      setFallbackItems((current) => {
        const existing = current.find((item) => item.id === product.id);

        if (existing) {
          return current.map((item) =>
            item.id === product.id ? { ...item, quantity: item.quantity + quantity } : item,
          );
        }

        return [
          ...current,
          {
            id: product.id,
            variantId: product.variantId,
            slug: product.slug,
            name: product.name,
            price: product.price,
            image: product.image,
            category: product.category,
            quantity,
          },
        ];
      });

      setIsOpen(true);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const cartId = await ensureMedusaCart();

      if (!cartId) {
        return;
      }

      const nextCart = await createStoreCartLineItem(cartId, {
        variantId: product.variantId,
        quantity,
      });

      if (nextCart.id) {
        setCart(nextCart);
      } else {
        await refreshCart();
      }
      setIsOpen(true);
    } catch {
      setError("Ürün sepete eklenirken bir sorun oluştu.");
    } finally {
      setIsLoading(false);
    }
  }

  async function removeItem(id: string) {
    if (!isMedusaMode || !activeCart.id) {
      setFallbackItems((current) => current.filter((item) => item.id !== id));
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      await deleteStoreCartLineItem(activeCart.id, id);
      await refreshCart();
    } catch {
      setError("Sepetten ürün kaldırılırken bir sorun oluştu.");
    } finally {
      setIsLoading(false);
    }
  }

  async function updateQuantity(id: string, quantity: number) {
    if (quantity <= 0) {
      await removeItem(id);
      return;
    }

    if (!isMedusaMode || !activeCart.id) {
      setFallbackItems((current) =>
        current.map((item) => (item.id === id ? { ...item, quantity } : item)),
      );
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      await updateStoreCartLineItem(activeCart.id, id, quantity);
      await refreshCart();
    } catch {
      setError("Sepet miktarı güncellenirken bir sorun oluştu.");
    } finally {
      setIsLoading(false);
    }
  }

  async function clearCart() {
    if (!isMedusaMode || !activeCart.id) {
      setFallbackItems([]);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      for (const item of activeCart.items) {
        await deleteStoreCartLineItem(activeCart.id, item.id);
      }

      await refreshCart();
    } catch {
      setError("Sepet temizlenirken bir sorun oluştu.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <CartContext.Provider
      value={{
        cartId: activeCart.id,
        regionId: activeCart.regionId,
        email: activeCart.email,
        shippingAddress: activeCart.shippingAddress,
        items: activeCart.items,
        itemCount: activeCart.itemCount,
        subtotal: activeCart.subtotal,
        total: activeCart.total,
        isOpen,
        isLoading,
        error,
        openCart: () => setIsOpen(true),
        closeCart: () => setIsOpen(false),
        refreshCart,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    return EMPTY_CART_CONTEXT;
  }

  return context;
}
