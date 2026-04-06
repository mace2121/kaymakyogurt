"use client";

import { ShoppingBag } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useCart } from "@/components/providers/cart-provider";
import type { Product } from "@/lib/types";

type AddToCartButtonProps = {
  product: Product;
  quantity?: number;
  className?: string;
  variant?: "default" | "secondary" | "outline";
};

export function AddToCartButton({
  product,
  quantity = 1,
  className,
  variant = "default",
}: AddToCartButtonProps) {
  const { addItem } = useCart();

  return (
    <Button
      className={className}
      onClick={(event) => {
        event.preventDefault();
        event.stopPropagation();
        void addItem(product, quantity);
      }}
      variant={variant}
    >
      <ShoppingBag className="size-4" />
      Sepete ekle
    </Button>
  );
}
