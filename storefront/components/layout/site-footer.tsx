import Link from "next/link";
import { Inter } from "next/font/google";

import { getStorefrontFooterSettings } from "@/lib/medusa/footer-settings";

const inter = Inter({
  subsets: ["latin"],
});

export async function SiteFooter() {
  const settings = await getStorefrontFooterSettings();

  return (
    <footer className="border-t border-border bg-card/50">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <div className="py-10 sm:py-12 md:py-14">
          <div className="space-y-8 xl:grid xl:grid-cols-[1.35fr_repeat(3,minmax(0,1fr))] xl:gap-10 xl:space-y-0">
            <div className="space-y-5">
              <Link className="inline-flex" href={settings.logo.href}>
                {/* Remote logo URLs from Medusa admin are easier to support with img here. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  alt={settings.logo.alt}
                  className="h-12 w-auto object-contain md:h-14"
                  height={settings.logo.height}
                  src={settings.logo.src}
                  width={settings.logo.width}
                />
              </Link>
              <p className="max-w-sm text-sm leading-7 text-muted-foreground">
                {settings.description}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 xl:col-span-3 xl:grid-cols-3 xl:gap-10">
              {settings.columns.map((column) => (
                <div key={column.title} className="space-y-4">
                  <p className="text-sm font-semibold text-foreground">{column.title}</p>
                  <nav className="grid gap-3 text-sm text-muted-foreground">
                    {column.links.map((link) => (
                      <Link
                        key={`${column.title}-${link.href}`}
                        className="transition hover:text-foreground"
                        href={link.href}
                      >
                        {link.label}
                      </Link>
                    ))}
                  </nav>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-4 border-t border-border py-5 pb-[calc(6rem+env(safe-area-inset-bottom))] md:flex-row md:items-center md:justify-between md:gap-5 md:py-6 md:pb-6">
          <p className="text-sm text-muted-foreground">
            {settings.copyrightLabel}{" "}
            <Link
              className={`${inter.className} text-[18px] font-bold text-foreground transition hover:opacity-80`}
              href={settings.providerHref}
              rel="noreferrer"
              target="_blank"
            >
              {settings.providerLabel}
              <span style={{ color: "#e11d48" }}>.</span>
            </Link>
          </p>

          <div className="flex items-center md:justify-end">
            {/* Remote payment artwork from Medusa admin is easier to support with img here. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              alt={settings.paymentImage.alt}
              className="h-7 w-auto object-contain sm:h-8 md:h-9"
              height={settings.paymentImage.height}
              src={settings.paymentImage.src}
              width={settings.paymentImage.width}
            />
          </div>
        </div>
      </div>
    </footer>
  );
}
