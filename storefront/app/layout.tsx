import type { Metadata } from "next";
import { Fraunces, Manrope } from "next/font/google";

import { CartSheetShell } from "@/components/cart/cart-sheet-shell";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteMobileBottomNav } from "@/components/layout/site-mobile-bottom-nav";
import { AnalyticsProvider } from "@/components/providers/analytics-provider";
import { CartProvider } from "@/components/providers/cart-provider";
import { MonitoringProvider } from "@/components/providers/monitoring-provider";
import { JsonLdScript } from "@/components/seo/json-ld";
import {
  buildOrganizationJsonLd,
  buildWebsiteJsonLd,
  DEFAULT_OG_IMAGE,
  getSiteUrl,
  SITE_DESCRIPTION,
  SITE_NAME,
} from "@/lib/seo";

import "./globals.css";

const sans = Manrope({
  subsets: ["latin"],
  variable: "--font-body",
});

const serif = Fraunces({
  subsets: ["latin"],
  variable: "--font-display",
});

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  applicationName: SITE_NAME,
  title: {
    default: SITE_NAME,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "tr_TR",
    siteName: SITE_NAME,
    url: getSiteUrl(),
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
    images: [
      {
        url: DEFAULT_OG_IMAGE,
        alt: SITE_NAME,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
    images: [DEFAULT_OG_IMAGE],
  },
  manifest: "/manifest.webmanifest",
  icons: {
    icon: "/favicon.ico",
    apple: "/logo.png",
  },
  category: "food",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html className={`${sans.variable} ${serif.variable}`} lang="tr">
      <body>
        <CartProvider>
          <AnalyticsProvider />
          <MonitoringProvider />
          <JsonLdScript data={buildOrganizationJsonLd()} />
          <JsonLdScript data={buildWebsiteJsonLd()} />
          <div className="min-h-screen bg-background text-foreground">
            <SiteHeader />
            <main className="mx-auto w-full max-w-7xl px-3 py-4 pb-[calc(6rem+env(safe-area-inset-bottom))] sm:px-4 sm:py-6 sm:pb-[calc(6.25rem+env(safe-area-inset-bottom))] md:px-6 md:py-10 md:pb-10">
              {children}
            </main>
            <SiteFooter />
            <SiteMobileBottomNav />
            <CartSheetShell />
          </div>
        </CartProvider>
      </body>
    </html>
  );
}
