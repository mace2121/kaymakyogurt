"use client";

import { useState } from "react";
import { Minus, Plus } from "lucide-react";

import { useCart } from "@/components/providers/cart-provider";
import { Button } from "@/components/ui/button";
import type { Product } from "@/lib/types";

export function ProductPurchasePanel({ product }: { product: Product }) {
  const [quantity, setQuantity] = useState(1);
  const { addItem } = useCart();

  return (
    <div className="space-y-4 rounded-xl border border-border bg-card p-5">
      <div className="flex items-center justify-between rounded-xl border border-border bg-background p-1">
        <button
          className="grid size-10 place-items-center rounded-xl text-muted-foreground transition hover:bg-accent"
          onClick={() => setQuantity((current) => Math.max(1, current - 1))}
          type="button"
        >
          <Minus className="size-4" />
        </button>
        <span className="text-sm font-semibold">{quantity} adet</span>
        <button
          className="grid size-10 place-items-center rounded-xl text-muted-foreground transition hover:bg-accent"
          onClick={() => setQuantity((current) => current + 1)}
          type="button"
        >
          <Plus className="size-4" />
        </button>
      </div>

      <Button
        className="w-full"
        data-testid="product-detail-add-to-cart"
        onClick={() => addItem(product, quantity)}
        size="lg"
      >
        Sepete ekle
      </Button>
    </div>
  );
}
