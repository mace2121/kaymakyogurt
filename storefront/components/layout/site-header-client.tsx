"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  ChevronRight,
  CreditCard,
  LogOut,
  MapPin,
  Menu,
  Package2,
  RotateCcw,
  Search,
  ShoppingBag,
  User,
  X,
} from "lucide-react";

import { useCart } from "@/components/providers/cart-provider";
import { useLogoutAction } from "@/components/account/use-logout-action";
import { buttonStyles } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCustomerSession } from "@/components/account/use-customer-session";
import type {
  StorefrontAccountMenuIcon,
  StorefrontCustomer,
  StorefrontHeaderSettings,
} from "@/lib/medusa/types";
import { cn } from "@/lib/utils";

type SiteHeaderClientProps = {
  settings: StorefrontHeaderSettings;
  initialCustomer: StorefrontCustomer | null;
};

const accountMenuIconMap: Record<StorefrontAccountMenuIcon, typeof User> = {
  user: User,
  package: Package2,
  "credit-card": CreditCard,
  "map-pin": MapPin,
  "log-out": LogOut,
  "rotate-ccw": RotateCcw,
};

const searchPlaceholder = "Ürün ara";
const quickAccessLabel = "Hızlı erişim";
const accountPromptLabel = "Müşteri hesabı";
const mobileNavLabel = "Mobil gezinme menüsü";

export function SiteHeaderClient({ settings, initialCustomer }: SiteHeaderClientProps) {
  const pathname = usePathname();
  const router = useRouter();
  const currentSearchParams = useSearchParams();
  const { itemCount, openCart } = useCart();
  const { customer } = useCustomerSession(initialCustomer);
  const { isPending: isLoggingOut, logout } = useLogoutAction();
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isAccountMenuOpen, setIsAccountMenuOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const accountMenuRef = useRef<HTMLDivElement>(null);

  const isAuthenticated = Boolean(customer);
  const customerName = useMemo(() => {
    if (!customer) {
      return "Müşteri";
    }

    return [customer.firstName, customer.lastName].filter(Boolean).join(" ").trim() || "Müşteri";
  }, [customer]);
  const safeReturnTo = pathname || "/";
  const loginHref = `/giris?returnTo=${encodeURIComponent(safeReturnTo)}`;
  const registerHref = `/giris?mode=register&returnTo=${encodeURIComponent(safeReturnTo)}`;

  function closeHeaderPanels() {
    setIsSearchOpen(false);
    setIsAccountMenuOpen(false);
    setIsMobileMenuOpen(false);
  }

  function submitSearch() {
    const normalizedQuery = (searchInputRef.current?.value ?? currentSearchParams.get("query") ?? "").trim();
    const params = new URLSearchParams();

    if (normalizedQuery) {
      params.set("query", normalizedQuery);
    }

    closeHeaderPanels();
    router.push(params.toString() ? `/urunler?${params.toString()}` : "/urunler");
  }

  useEffect(() => {
    if (!isSearchOpen) {
      return;
    }

    searchInputRef.current?.focus();
  }, [isSearchOpen]);

  useEffect(() => {
    if (!isAccountMenuOpen) {
      return;
    }

    function handlePointerDown(event: PointerEvent) {
      if (!accountMenuRef.current?.contains(event.target as Node)) {
        setIsAccountMenuOpen(false);
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [isAccountMenuOpen]);

  useEffect(() => {
    if (!isMobileMenuOpen) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsMobileMenuOpen(false);
      }
    }

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isMobileMenuOpen]);

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-border/80 bg-background/95 backdrop-blur">
        <div className="hidden border-b border-border/60 bg-muted/40 md:block">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-6 py-2 text-xs text-muted-foreground">
            <p>{settings.topAnnouncement}</p>
            <p>{settings.supportLine}</p>
          </div>
        </div>

        <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 md:gap-4 md:px-6 md:py-4">
          <button
            aria-label="Menüyü aç"
            className={cn(buttonStyles({ size: "icon", variant: "outline" }), "md:hidden")}
            onClick={() => {
              setIsMobileMenuOpen(true);
              setIsSearchOpen(false);
              setIsAccountMenuOpen(false);
            }}
            type="button"
          >
            <Menu className="size-4" />
          </button>

          <Link className="shrink-0" href={settings.logo.href} onClick={closeHeaderPanels}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              alt={settings.logo.alt}
              className="h-10 w-auto object-contain sm:h-11 md:h-14"
              height={settings.logo.height}
              src={settings.logo.src}
              width={settings.logo.width}
            />
          </Link>

          <nav className="hidden md:flex md:flex-1 md:items-center md:justify-center md:gap-1">
            {settings.navigation.map((item) => (
              <Link
                key={`${item.href}-${item.label}`}
                aria-current={pathname === item.href ? "page" : undefined}
                className={cn(
                  "rounded-xl px-4 py-2 text-[13px] font-semibold uppercase tracking-[0.18em] transition-colors",
                  pathname === item.href
                    ? "bg-accent text-foreground"
                    : "text-muted-foreground hover:bg-accent hover:text-foreground",
                )}
                href={item.href}
                onClick={closeHeaderPanels}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-2">
            <div
              className={cn(
                "flex items-center justify-end overflow-hidden rounded-xl border border-border bg-card transition-all duration-300",
                isSearchOpen ? "w-[13rem] px-2 sm:w-[16rem]" : "w-10 px-0",
              )}
            >
              {isSearchOpen ? (
                <form
                  className="flex w-full items-center"
                  onSubmit={(event) => {
                    event.preventDefault();
                    submitSearch();
                  }}
                >
                  <button
                    aria-label="Aramayı başlat"
                    className="ml-2 grid size-8 shrink-0 place-items-center rounded-xl text-muted-foreground transition hover:bg-accent"
                    type="submit"
                  >
                    <Search className="size-4" />
                  </button>
                  <Input
                    key={currentSearchParams.get("query") ?? ""}
                    ref={searchInputRef}
                    className="h-10 border-0 bg-transparent px-3 shadow-none focus-visible:ring-0"
                    defaultValue={currentSearchParams.get("query") ?? ""}
                    onKeyDown={(event) => {
                      if (event.key === "Escape") {
                        setIsSearchOpen(false);
                      }
                    }}
                    placeholder={searchPlaceholder}
                  />
                  <button
                    className="grid size-8 shrink-0 place-items-center rounded-xl text-muted-foreground transition hover:bg-accent"
                    onClick={() => setIsSearchOpen(false)}
                    type="button"
                  >
                      <X className="size-4" />
                    </button>
                </form>
              ) : (
                <button
                  className="grid size-10 place-items-center rounded-xl text-muted-foreground transition hover:bg-accent"
                  onClick={() => {
                    setIsSearchOpen(true);
                    setIsAccountMenuOpen(false);
                    setIsMobileMenuOpen(false);
                  }}
                  type="button"
                >
                  <Search className="size-4" />
                </button>
              )}
            </div>

            <div
              ref={accountMenuRef}
              className="relative hidden md:block"
              onBlur={(event) => {
                if (
                  event.relatedTarget instanceof Node &&
                  accountMenuRef.current?.contains(event.relatedTarget)
                ) {
                  return;
                }

                setIsAccountMenuOpen(false);
              }}
              onFocus={() => setIsAccountMenuOpen(true)}
              onMouseEnter={() => setIsAccountMenuOpen(true)}
              onMouseLeave={() => setIsAccountMenuOpen(false)}
            >
              <button
                aria-expanded={isAccountMenuOpen}
                aria-haspopup="menu"
                className={buttonStyles({ size: "icon", variant: "outline" })}
                onClick={() => setIsAccountMenuOpen((open) => !open)}
                onKeyDown={(event) => {
                  if (event.key === "Escape") {
                    setIsAccountMenuOpen(false);
                    event.currentTarget.blur();
                  }
                }}
                type="button"
              >
                <User className="size-4" />
              </button>

              <div
                className={cn(
                  "absolute left-1/2 top-full z-40 w-72 -translate-x-1/2 pt-2 transition duration-200",
                  isAccountMenuOpen
                    ? "pointer-events-auto translate-y-0 opacity-100"
                    : "pointer-events-none -translate-y-2 opacity-0",
                )}
              >
                <div className="rounded-xl border border-border bg-background p-2 shadow-lg">
                  {isAuthenticated ? (
                    <>
                      <div className="px-3 pb-2 pt-1">
                        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-muted-foreground">
                          {quickAccessLabel}
                        </p>
                        <p className="mt-2 text-sm text-foreground">{customerName}</p>
                      </div>

                      <nav aria-label={quickAccessLabel} className="space-y-1">
                        {settings.accountMenu.map((item) => {
                          const ItemIcon = item.icon ? accountMenuIconMap[item.icon] : User;
                          const itemKey = `${item.action ?? "link"}-${item.href ?? item.label}`;
                          const itemContent = (
                            <>
                              <span className="flex items-center gap-3">
                                <span className="inline-flex size-8 items-center justify-center rounded-xl border border-border bg-card text-muted-foreground">
                                  <ItemIcon className="size-4" />
                                </span>
                                <span>{item.label}</span>
                              </span>
                              <ChevronRight className="size-4 text-muted-foreground" />
                            </>
                          );

                          if (item.action === "logout") {
                            return (
                              <button
                                key={itemKey}
                                className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm text-foreground transition hover:bg-accent disabled:cursor-not-allowed disabled:opacity-70"
                                disabled={isLoggingOut}
                                onClick={() => {
                                  closeHeaderPanels();
                                  logout();
                                }}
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
                                "flex items-center justify-between rounded-xl px-3 py-2 text-sm text-foreground transition hover:bg-accent",
                                pathname === item.href ? "bg-accent" : "bg-transparent",
                              )}
                              href={item.href ?? "/hesabim"}
                              onClick={closeHeaderPanels}
                            >
                              {itemContent}
                            </Link>
                          );
                        })}
                      </nav>
                    </>
                  ) : (
                    <div className="grid gap-2 p-3">
                      <Link className={buttonStyles({ className: "w-full" })} href={loginHref}>
                        Giriş yap
                      </Link>
                      <Link
                        className={buttonStyles({ className: "w-full", variant: "outline" })}
                        href={registerHref}
                      >
                        Kayıt ol
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="relative hidden md:block">
              <button
                aria-label="Sepeti aç"
                className={buttonStyles({ size: "icon", variant: "outline" })}
                onClick={() => {
                  openCart();
                  setIsAccountMenuOpen(false);
                  setIsSearchOpen(false);
                  setIsMobileMenuOpen(false);
                }}
                type="button"
              >
                <ShoppingBag className="size-4" />
              </button>

              {itemCount > 0 ? (
                <span className="absolute -right-1.5 -top-1.5 inline-flex min-w-5 items-center justify-center rounded-xl bg-foreground px-1.5 py-0.5 text-[10px] font-semibold text-background">
                  {itemCount}
                </span>
              ) : null}
            </div>
          </div>
        </div>
      </header>

      <div
        className={cn(
          "fixed inset-0 z-40 bg-black/35 backdrop-blur-sm transition md:hidden",
          isMobileMenuOpen ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0",
        )}
        onClick={() => setIsMobileMenuOpen(false)}
      />

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-[88vw] max-w-sm flex-col border-r border-border bg-background shadow-2xl transition-transform duration-300 md:hidden",
          isMobileMenuOpen ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex items-center justify-between border-b border-border px-4 py-4">
          <Link className="shrink-0" href={settings.logo.href} onClick={closeHeaderPanels}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              alt={settings.logo.alt}
              className="h-10 w-auto object-contain"
              height={settings.logo.height}
              src={settings.logo.src}
              width={settings.logo.width}
            />
          </Link>

          <button
            aria-label="Menüyü kapat"
            className={buttonStyles({ size: "icon", variant: "ghost" })}
            onClick={() => setIsMobileMenuOpen(false)}
            type="button"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-5">
          <div className="space-y-5">
            <div className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-muted-foreground">
                Menü
              </p>
              <nav aria-label={mobileNavLabel} className="space-y-1">
                {settings.navigation.map((item) => (
                  <Link
                    key={`${item.href}-${item.label}-mobile`}
                    aria-current={pathname === item.href ? "page" : undefined}
                    className={cn(
                      "flex items-center justify-between rounded-xl px-4 py-3 text-sm font-semibold uppercase tracking-[0.16em] transition-colors",
                      pathname === item.href
                        ? "bg-accent text-foreground"
                        : "bg-card text-muted-foreground hover:bg-accent hover:text-foreground",
                    )}
                    href={item.href}
                    onClick={closeHeaderPanels}
                  >
                    <span>{item.label}</span>
                    <ChevronRight className="size-4" />
                  </Link>
                ))}
              </nav>
            </div>

            <div className="space-y-3 border-t border-border pt-5">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-muted-foreground">
                {isAuthenticated ? quickAccessLabel : accountPromptLabel}
              </p>

              {isAuthenticated ? (
                <div className="space-y-1">
                  {settings.accountMenu.map((item) => {
                    const itemKey = `${item.action ?? "link"}-${item.href ?? item.label}-drawer`;

                    if (item.action === "logout") {
                      return (
                        <button
                          key={itemKey}
                          className="flex w-full items-center justify-between rounded-xl px-4 py-3 text-left text-sm text-foreground transition hover:bg-accent disabled:cursor-not-allowed disabled:opacity-70"
                          disabled={isLoggingOut}
                          onClick={() => {
                            closeHeaderPanels();
                            logout();
                          }}
                          type="button"
                        >
                          <span>{item.label}</span>
                          <ChevronRight className="size-4 text-muted-foreground" />
                        </button>
                      );
                    }

                    return (
                      <Link
                        key={itemKey}
                        className="flex items-center justify-between rounded-xl px-4 py-3 text-sm text-foreground transition hover:bg-accent"
                        href={item.href ?? "/hesabim"}
                        onClick={closeHeaderPanels}
                      >
                        <span>{item.label}</span>
                        <ChevronRight className="size-4 text-muted-foreground" />
                      </Link>
                    );
                  })}
                </div>
              ) : (
                <div className="grid gap-2">
                  <Link className={buttonStyles({ className: "w-full" })} href={loginHref}>
                    Giriş yap
                  </Link>
                  <Link
                    className={buttonStyles({ className: "w-full", variant: "outline" })}
                    href={registerHref}
                  >
                    Kayıt ol
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-2 border-t border-border bg-card/70 px-4 py-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-muted-foreground">
            Bilgilendirme
          </p>
          <p className="text-sm text-foreground">{settings.topAnnouncement}</p>
          <p className="text-sm text-muted-foreground">{settings.supportLine}</p>
        </div>
      </aside>
    </>
  );
}
