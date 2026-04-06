"use client";

import { useEffect, useRef } from "react";
import Script from "next/script";
import { usePathname } from "next/navigation";

import {
  getGoogleAnalyticsId,
  isInternalAnalyticsEnabled,
  reportPageView,
} from "@/lib/monitoring";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

const measurementId = getGoogleAnalyticsId();
const internalAnalyticsEnabled = isInternalAnalyticsEnabled();

export function AnalyticsProvider() {
  const pathname = usePathname();
  const previousPathRef = useRef<string>("");

  useEffect(() => {
    const search =
      typeof window !== "undefined" ? window.location.search : "";
    const fullPath = search ? `${pathname}${search}` : pathname;

    if (!fullPath || previousPathRef.current === fullPath) {
      return;
    }

    previousPathRef.current = fullPath;

    if (measurementId && typeof window !== "undefined" && typeof window.gtag === "function") {
      window.gtag("config", measurementId, {
        page_path: fullPath,
        page_title: document.title,
      });
    }

    if (internalAnalyticsEnabled) {
      void reportPageView({
        event: "page_view",
        pathname,
        search,
        title: typeof document !== "undefined" ? document.title : undefined,
        referrer: typeof document !== "undefined" ? document.referrer : undefined,
      });
    }
  }, [pathname]);

  if (!measurementId) {
    return null;
  }

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${measurementId}`}
        strategy="afterInteractive"
      />
      <Script id="ga4-init" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){window.dataLayer.push(arguments);}
          window.gtag = gtag;
          gtag('js', new Date());
          gtag('config', '${measurementId}', {
            send_page_view: false
          });
        `}
      </Script>
    </>
  );
}
