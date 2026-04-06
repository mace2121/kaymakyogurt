import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

type PageIntroProps = {
  eyebrow: string;
  title: string;
  description?: string;
  actions?: ReactNode;
  aside?: ReactNode;
  footer?: ReactNode;
  className?: string;
  titleClassName?: string;
  descriptionClassName?: string;
};

export function PageIntro({
  eyebrow,
  title,
  description,
  actions,
  aside,
  footer,
  className,
  titleClassName,
  descriptionClassName,
}: PageIntroProps) {
  return (
    <section
      className={cn(
        "rounded-xl border border-border bg-background p-5 shadow-sm sm:p-8 md:p-10",
        className,
      )}
    >
      <div
        className={cn(
          "flex flex-col gap-5 sm:gap-6",
          (actions || aside) && "lg:flex-row lg:items-end lg:justify-between",
        )}
      >
        <div className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-muted-foreground">
            {eyebrow}
          </p>
          <h1
            className={cn(
              "max-w-3xl font-serif text-[2.35rem] font-semibold leading-[0.94] sm:text-4xl md:text-[3.2rem]",
              titleClassName,
            )}
          >
            {title}
          </h1>
          {description ? (
            <p
              className={cn(
                "max-w-2xl text-sm leading-7 text-muted-foreground md:text-base",
                descriptionClassName,
              )}
            >
              {description}
            </p>
          ) : null}
        </div>

        {aside ? <div className="w-full lg:max-w-sm">{aside}</div> : null}
        {actions ? <div className="flex w-full flex-wrap items-center gap-3 lg:w-auto">{actions}</div> : null}
      </div>

      {footer ? <div className="mt-5 sm:mt-6">{footer}</div> : null}
    </section>
  );
}
