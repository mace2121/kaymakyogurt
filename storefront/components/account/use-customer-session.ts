"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

import type { StorefrontCustomer } from "@/lib/medusa/types";

type SessionResponse = {
  authenticated?: boolean;
  customer?: StorefrontCustomer | null;
};

export function useCustomerSession(initialCustomer: StorefrontCustomer | null) {
  const pathname = usePathname();
  const [customer, setCustomer] = useState<StorefrontCustomer | null>(initialCustomer);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    setCustomer(initialCustomer);
  }, [initialCustomer]);

  useEffect(() => {
    let isMounted = true;

    async function syncSession() {
      setIsLoading(true);

      try {
        const response = await fetch("/api/auth/session", {
          cache: "no-store",
        });
        const result = (await response.json().catch(() => null)) as SessionResponse | null;

        if (!isMounted || !response.ok || !result) {
          return;
        }

        setCustomer(result.customer ?? null);
      } catch {
        return;
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    void syncSession();

    return () => {
      isMounted = false;
    };
  }, [pathname, initialCustomer]);

  return {
    customer,
    isLoading,
  };
}
