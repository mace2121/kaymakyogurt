"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

import { reportClientError } from "@/lib/monitoring";

export function MonitoringProvider() {
  const pathname = usePathname();

  useEffect(() => {
    function onError(event: ErrorEvent) {
      void reportClientError({
        source: "runtime",
        message: event.message || "Unhandled runtime error",
        stack: event.error?.stack,
        pathname,
      });
    }

    function onUnhandledRejection(event: PromiseRejectionEvent) {
      const reason =
        typeof event.reason === "string"
          ? event.reason
          : event.reason instanceof Error
            ? event.reason.message
            : "Unhandled promise rejection";

      const stack =
        event.reason instanceof Error ? event.reason.stack : undefined;

      void reportClientError({
        source: "runtime",
        message: reason,
        stack,
        pathname,
      });
    }

    window.addEventListener("error", onError);
    window.addEventListener("unhandledrejection", onUnhandledRejection);

    return () => {
      window.removeEventListener("error", onError);
      window.removeEventListener("unhandledrejection", onUnhandledRejection);
    };
  }, [pathname]);

  return null;
}
