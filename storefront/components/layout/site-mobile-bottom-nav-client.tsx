"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { House, LayoutGrid, ShoppingBag, User } from "lucide-react";

import { useCart } from "@/components/providers/cart-provider";
import type { StorefrontMobileNavIcon, StorefrontMobileNavItem } from "@/lib/medusa/types";
import { cn } from "@/lib/utils";

type SiteMobileBottomNavClientProps = {
  items: StorefrontMobileNavItem[];
};

const mobileNavIconMap: Record<StorefrontMobileNavIcon, typeof House> = {
  house: House,
  "layout-grid": LayoutGrid,
  user: User,
  "shopping-bag": ShoppingBag,
};

function isItemActive(pathname: string, item: StorefrontMobileNavItem, isCartOpen: boolean) {
  if (item.action === "cart") {
    return isCartOpen;
  }

  if (!item.href) {
    return false;
  }

  if (item.href === "/") {
    return pathname === "/";
  }

  if (item.href === "/urunler") {
    return pathname === "/urunler" || pathname.startsWith("/kategori/") || pathname.startsWith("/urun/");
  }

  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}

export function SiteMobileBottomNavClient({ items }: SiteMobileBottomNavClientProps) {
  const pathname = usePathname();
  const { itemCount, isOpen, openCart } = useCart();

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border/80 bg-background/95 backdrop-blur md:hidden"
      data-testid="mobile-bottom-nav"
    >
      <div className="mx-auto grid max-w-7xl grid-cols-4 gap-1 px-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] pt-2">
        {items.map((item) => {
          const Icon = mobileNavIconMap[item.icon];
          const active = isItemActive(pathname, item, isOpen);
          const sharedClassName = cn(
            "relative flex min-h-[64px] flex-col items-center justify-center gap-1 rounded-xl px-2 py-2 text-[11px] font-semibold transition-colors",
            active
              ? "bg-accent text-foreground"
              : "text-muted-foreground hover:bg-accent hover:text-foreground",
          );

          if (item.action === "cart") {
            return (
              <button
                key={`${item.label}-cart`}
                className={sharedClassName}
                onClick={openCart}
                type="button"
              >
                <span className="relative">
                  <Icon className="size-[18px]" />
                  {itemCount > 0 ? (
                    <span className="absolute -right-2 -top-2 inline-flex min-w-4 items-center justify-center rounded-xl bg-foreground px-1 py-0.5 text-[9px] font-semibold text-background">
                      {itemCount}
                    </span>
                  ) : null}
                </span>
                <span>{item.label}</span>
              </button>
            );
          }

          return (
            <Link key={`${item.href}-${item.label}`} className={sharedClassName} href={item.href ?? "/"}>
              <Icon className="size-[18px]" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
