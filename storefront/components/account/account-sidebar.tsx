"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CreditCard,
  LogOut,
  MapPin,
  RotateCcw,
  Package2,
  User,
} from "lucide-react";

import { useLogoutAction } from "@/components/account/use-logout-action";
import { buttonStyles } from "@/components/ui/button";
import type { StorefrontAccountMenuIcon, StorefrontAccountSettings } from "@/lib/medusa/types";
import { cn } from "@/lib/utils";

type AccountSidebarProps = {
  settings: StorefrontAccountSettings;
};

const iconMap: Record<StorefrontAccountMenuIcon, typeof User> = {
  user: User,
  package: Package2,
  "credit-card": CreditCard,
  "map-pin": MapPin,
  "log-out": LogOut,
  "rotate-ccw": RotateCcw,
};

export function AccountSidebar({ settings }: AccountSidebarProps) {
  const pathname = usePathname();
  const { isPending: isLoggingOut, logout } = useLogoutAction();

  return (
    <aside className="space-y-4">
      <nav className="rounded-xl border border-border bg-background p-3">
        <div className="px-3 pb-3 pt-2">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-muted-foreground">
            Hesap menüsü
          </p>
        </div>

        <div className="space-y-1">
          {settings.navigation.map((item) => {
            const Icon = iconMap[item.icon];
            const isActive = pathname === item.href;
            const itemKey = `${item.action ?? "link"}-${item.href ?? item.label}`;
            const itemContent = (
              <span className="flex items-center gap-3">
                <span className="inline-flex size-9 items-center justify-center rounded-xl border border-border bg-card">
                  <Icon className="size-4" />
                </span>
                <span>{item.label}</span>
              </span>
            );

            if (item.action === "logout") {
              return (
                <button
                  key={itemKey}
                  className="flex w-full items-center justify-between rounded-xl px-3 py-3 text-left text-sm font-medium text-muted-foreground transition hover:bg-accent hover:text-foreground disabled:cursor-not-allowed disabled:opacity-70"
                  disabled={isLoggingOut}
                  onClick={logout}
                  type="button"
                >
                  {itemContent}
                </button>
              );
            }

            return (
              <Link
                key={itemKey}
                className={cn(
                  "flex items-center justify-between rounded-xl px-3 py-3 text-sm font-medium transition",
                  isActive ? "bg-accent text-foreground" : "text-muted-foreground hover:bg-accent hover:text-foreground",
                )}
                href={item.href ?? "/hesabim"}
              >
                {itemContent}
              </Link>
            );
          })}
        </div>
      </nav>

      <div className="rounded-xl border border-border bg-card p-5">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-muted-foreground">
          Destek
        </p>
        <h2 className="mt-3 font-serif text-[1.75rem] font-semibold leading-none">
          {settings.supportTitle}
        </h2>
        <p className="mt-3 text-sm leading-7 text-muted-foreground">
          {settings.supportDescription}
        </p>
        <Link
          className={buttonStyles({ className: "mt-4 w-full", size: "lg", variant: "outline" })}
          href={settings.supportLink.href}
        >
          {settings.supportLink.label}
        </Link>
      </div>
    </aside>
  );
}
