import Link from "next/link";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { SocialIcon } from "react-social-icons";

import { ContactForm } from "@/components/contact/contact-form";
import { buttonStyles } from "@/components/ui/button";
import type { StorefrontContactInfoItem, StorefrontContactSettings } from "@/lib/medusa/types";

type ContactPageContentProps = {
  settings: StorefrontContactSettings;
};

const infoIconMap: Record<string, typeof MapPin> = {
  Adres: MapPin,
  Telefon: Phone,
  "E-posta": Mail,
};

function ContactInfoCard({ item }: { item: StorefrontContactInfoItem }) {
  const Icon = infoIconMap[item.label] ?? MapPin;

  return (
    <article className="rounded-xl border border-border bg-background p-5">
      <div className="flex items-start gap-4">
        <span className="inline-flex size-11 items-center justify-center rounded-xl border border-border bg-card text-muted-foreground">
          <Icon className="size-5" />
        </span>

        <div className="min-w-0 flex-1 space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-muted-foreground">
            {item.label}
          </p>
          {item.href ? (
            <Link
              className="block font-serif text-[1.6rem] font-semibold leading-none text-foreground transition hover:opacity-80"
              href={item.href}
            >
              {item.value}
            </Link>
          ) : (
            <div className="block font-serif text-[1.6rem] font-semibold leading-none text-foreground">
              {item.value}
            </div>
          )}
          {item.description ? (
            <p className="text-sm leading-7 text-muted-foreground md:text-base">{item.description}</p>
          ) : null}
        </div>
      </div>
    </article>
  );
}

export function ContactPageContent({ settings }: ContactPageContentProps) {
  return (
    <div className="grid gap-6 lg:grid-cols-[0.92fr_1.08fr]">
      <div className="space-y-6">
        <section className="rounded-xl border border-border bg-background p-6 md:p-7">
          <div className="space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-muted-foreground">
              {settings.eyebrow}
            </p>
            <h1 className="max-w-2xl font-serif text-4xl font-semibold leading-[0.94] md:text-[3.15rem]">
              {settings.title}
            </h1>
            <p className="max-w-xl text-sm leading-7 text-muted-foreground md:text-base">
              {settings.description}
            </p>
          </div>
        </section>

        <div className="grid gap-4">
          {settings.infoItems.map((item) => (
            <ContactInfoCard key={`${item.label}-${item.value}`} item={item} />
          ))}
        </div>

        <section className="rounded-xl border border-border bg-card p-6">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-muted-foreground">
              Sosyal medya
            </p>
            <h2 className="font-serif text-[1.8rem] font-semibold leading-none">
              Güncellemeleri takip edin
            </h2>
          </div>

          <div className="mt-5 flex flex-wrap gap-3">
            {settings.socials.map((item) => (
              <SocialIcon
                key={item.label}
                aria-label={item.label}
                bgColor="transparent"
                borderRadius="0.75rem"
                className="rounded-xl border border-border transition hover:bg-accent"
                fgColor="currentColor"
                label={item.label}
                network={item.icon}
                rel="noreferrer"
                style={{ height: 44, width: 44 }}
                target="_blank"
                url={item.href}
              />
            ))}
          </div>

          <Link
            className={buttonStyles({
              className:
                "mt-5 w-full border-[#25d366] bg-[#25d366] text-[#111111] hover:bg-[#21bf5a] hover:text-[#111111]",
              size: "lg",
            })}
            href={settings.whatsapp.href}
            rel="noreferrer"
            target="_blank"
          >
            <MessageCircle className="size-4" />
            {settings.whatsapp.label}
          </Link>
        </section>
      </div>

      <ContactForm
        description={settings.formDescription}
        subjectOptions={settings.subjectOptions}
        successMessage={settings.successMessage}
        title={settings.formTitle}
      />
    </div>
  );
}
