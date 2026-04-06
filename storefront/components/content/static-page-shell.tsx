import Link from "next/link";

import { PageIntro } from "@/components/content/page-intro";
import { buttonStyles } from "@/components/ui/button";

type StaticPageShellProps = {
  eyebrow: string;
  title: string;
  description: string;
  primaryHref: string;
  primaryLabel: string;
  secondaryHref: string;
  secondaryLabel: string;
};

export function StaticPageShell({
  eyebrow,
  title,
  description,
  primaryHref,
  primaryLabel,
  secondaryHref,
  secondaryLabel,
}: StaticPageShellProps) {
  return (
    <div className="space-y-6">
      <PageIntro description={description} eyebrow={eyebrow} title={title} />

      <section className="rounded-xl border border-dashed border-border bg-card p-6">
        <h2 className="font-serif text-[1.95rem] font-semibold leading-none md:text-[2.2rem]">
          Hazır yüzey
        </h2>
        <p className="mt-3 max-w-2xl text-sm leading-7 text-muted-foreground md:text-base">
          Bu sayfa footer link akışını tamamlamak için hazırlandı. Sonraki aşamada Medusa, CMS
          veya gerçek içerik katmanıyla doldurulabilir.
        </p>
      </section>

      <div className="flex flex-wrap gap-3">
        <Link className={buttonStyles({ size: "lg" })} href={primaryHref}>
          {primaryLabel}
        </Link>
        <Link className={buttonStyles({ size: "lg", variant: "outline" })} href={secondaryHref}>
          {secondaryLabel}
        </Link>
      </div>
    </div>
  );
}
