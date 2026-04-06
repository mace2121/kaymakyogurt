import Link from "next/link";

import { PageIntro } from "@/components/content/page-intro";
import { SubpageSidebar } from "@/components/content/subpage-sidebar";
import { buttonStyles } from "@/components/ui/button";
import { getStorefrontSubpageSidebarSettings } from "@/lib/medusa/subpage-sidebar-settings";
import type { StorefrontContentPage } from "@/lib/medusa/types";

type StructuredContentPageProps = {
  page: StorefrontContentPage;
  withSidebar?: boolean;
};

async function ContentBody({ page }: { page: StorefrontContentPage }) {
  return (
    <div className="space-y-8">
      <PageIntro
        actions={
          page.cta || page.secondaryCta ? (
            <>
              {page.cta ? (
                <Link className={buttonStyles({ size: "lg" })} href={page.cta.href}>
                  {page.cta.label}
                </Link>
              ) : null}
              {page.secondaryCta ? (
                <Link
                  className={buttonStyles({ size: "lg", variant: "outline" })}
                  href={page.secondaryCta.href}
                >
                  {page.secondaryCta.label}
                </Link>
              ) : null}
            </>
          ) : undefined
        }
        description={page.description}
        eyebrow={page.eyebrow}
        title={page.title}
      />

      {page.cards?.length ? (
        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {page.cards.map((card) => (
            <article
              key={`${page.slug}-${card.title}`}
              className="rounded-xl border border-border bg-background p-5"
            >
              {card.meta ? (
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-muted-foreground">
                  {card.meta}
                </p>
              ) : null}
              <h2 className="mt-3 font-serif text-[1.9rem] font-semibold leading-none">
                {card.title}
              </h2>
              <p className="mt-3 text-sm leading-7 text-muted-foreground md:text-base">
                {card.description}
              </p>
            </article>
          ))}
        </section>
      ) : null}

      {page.sections?.length ? (
        <section className="grid gap-4">
          {page.sections.map((section) => (
            <article
              key={`${page.slug}-${section.title}`}
              className="rounded-xl border border-border bg-background p-6 md:p-7"
            >
              <div className="max-w-3xl space-y-4">
                <div className="space-y-2">
                  <h2 className="font-serif text-[2rem] font-semibold leading-none md:text-[2.35rem]">
                    {section.title}
                  </h2>
                  {section.description ? (
                    <p className="text-sm leading-7 text-muted-foreground md:text-base">
                      {section.description}
                    </p>
                  ) : null}
                </div>

                {section.paragraphs?.map((paragraph, index) => (
                  <p
                    key={`${section.title}-paragraph-${index}`}
                    className="text-sm leading-7 text-muted-foreground md:text-base"
                  >
                    {paragraph}
                  </p>
                ))}

                {section.bullets?.length ? (
                  <div className="grid gap-3">
                    {section.bullets.map((bullet) => (
                      <div
                        key={`${section.title}-${bullet}`}
                        className="rounded-xl border border-border bg-card px-4 py-3 text-sm leading-6 text-foreground"
                      >
                        {bullet}
                      </div>
                    ))}
                  </div>
                ) : null}

                {section.note ? (
                  <div className="rounded-xl border border-border bg-card px-4 py-3 text-sm leading-6 text-muted-foreground">
                    {section.note}
                  </div>
                ) : null}
              </div>
            </article>
          ))}
        </section>
      ) : null}

      {page.faqs?.length ? (
        <section className="space-y-4">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-muted-foreground">
              Sık sorulanlar
            </p>
            <h2 className="font-serif text-4xl font-semibold">Hızlı cevaplar</h2>
          </div>
          <div className="grid gap-3">
            {page.faqs.map((faq) => (
              <details
                key={`${page.slug}-${faq.question}`}
                className="rounded-xl border border-border bg-background p-5"
              >
                <summary className="cursor-pointer list-none text-base font-semibold text-foreground">
                  {faq.question}
                </summary>
                <p className="mt-3 text-sm leading-7 text-muted-foreground md:text-base">
                  {faq.answer}
                </p>
              </details>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}

export async function StructuredContentPage({
  page,
  withSidebar = true,
}: StructuredContentPageProps) {
  if (!withSidebar) {
    return <ContentBody page={page} />;
  }

  const sidebarSettings = await getStorefrontSubpageSidebarSettings();

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_280px]">
      <div className="min-w-0">
        <ContentBody page={page} />
      </div>
      <SubpageSidebar settings={sidebarSettings} />
    </div>
  );
}
