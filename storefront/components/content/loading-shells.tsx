import { Skeleton } from "@/components/ui/skeleton";

export function HomePageLoadingShell() {
  return (
    <div className="space-y-10">
      <section className="overflow-hidden rounded-xl border border-border bg-card p-5 sm:p-6 md:p-8">
        <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_340px] lg:min-h-[500px] lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="flex flex-col gap-5">
            <div className="flex items-center justify-between">
              <Skeleton className="h-11 w-40" />
              <Skeleton className="h-5 w-16" />
            </div>
            <div className="mt-6 space-y-4 lg:mt-auto lg:pb-8">
              <Skeleton className="h-16 w-full max-w-2xl" />
              <Skeleton className="h-16 w-full max-w-xl" />
              <Skeleton className="h-5 w-full max-w-xl" />
              <Skeleton className="h-5 w-4/5 max-w-lg" />
              <Skeleton className="mt-4 h-11 w-40" />
            </div>
          </div>
          <div className="hidden gap-3 md:grid md:grid-rows-3">
            {Array.from({ length: 3 }).map((_, index) => (
              <div
                key={index}
                className="flex items-center gap-4 rounded-xl border border-border bg-background p-4"
              >
                <Skeleton className="size-[68px] shrink-0" />
                <div className="min-w-0 flex-1 space-y-2">
                  <Skeleton className="h-4 w-20" />
                  <Skeleton className="h-5 w-full" />
                  <Skeleton className="h-5 w-28" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {Array.from({ length: 2 }).map((_, sectionIndex) => (
        <section key={sectionIndex} className="space-y-5">
          <div className="flex items-end justify-between gap-4">
            <div className="space-y-3">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-11 w-72" />
            </div>
            <Skeleton className="hidden h-11 w-40 sm:block" />
          </div>
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, cardIndex) => (
              <ProductCardLoadingShell key={cardIndex} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

export function CatalogPageLoadingShell() {
  return (
    <div className="space-y-5 sm:space-y-6">
      <div className="space-y-4 rounded-xl border border-border bg-background p-6 sm:p-8">
        <Skeleton className="h-4 w-28" />
        <Skeleton className="h-12 w-72 max-w-full" />
        <Skeleton className="h-5 w-full max-w-2xl" />
        <div className="max-w-md">
          <Skeleton className="h-14 w-full" />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, index) => (
          <ProductCardLoadingShell key={index} />
        ))}
      </div>
    </div>
  );
}

export function ProductDetailLoadingShell() {
  return (
    <div className="space-y-8">
      <div className="grid gap-6 lg:grid-cols-[1fr_0.92fr] lg:gap-8">
        <div className="space-y-4">
          <Skeleton className="aspect-square w-full" />
        </div>
        <section className="space-y-5 rounded-xl border border-border bg-background p-6 md:p-8">
          <Skeleton className="h-8 w-20" />
          <Skeleton className="h-14 w-64 max-w-full" />
          <Skeleton className="h-6 w-32" />
          <div className="grid gap-3 sm:grid-cols-3">
            {Array.from({ length: 3 }).map((_, index) => (
              <Skeleton key={index} className="h-24 w-full" />
            ))}
          </div>
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-12 w-full" />
        </section>
      </div>

      <section className="space-y-4 rounded-xl border border-border bg-background p-6 md:p-8">
        <div className="flex gap-3">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-10 w-28" />
          ))}
        </div>
        <Skeleton className="h-5 w-full" />
        <Skeleton className="h-5 w-4/5" />
      </section>
    </div>
  );
}

export function NewsDetailLoadingShell() {
  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
      <section className="space-y-6">
        <Skeleton className="h-4 w-28" />
        <Skeleton className="h-14 w-full max-w-3xl" />
        <Skeleton className="aspect-[16/9] w-full" />
        <div className="space-y-3">
          <Skeleton className="h-5 w-full" />
          <Skeleton className="h-5 w-full" />
          <Skeleton className="h-5 w-5/6" />
        </div>
      </section>
      <aside className="space-y-4">
        <Skeleton className="h-10 w-36" />
        {Array.from({ length: 3 }).map((_, index) => (
          <div
            key={index}
            className="flex items-center gap-3 rounded-xl border border-border bg-background p-3"
          >
            <Skeleton className="size-16 shrink-0" />
            <div className="min-w-0 flex-1 space-y-2">
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-5 w-full" />
            </div>
          </div>
        ))}
      </aside>
    </div>
  );
}

function ProductCardLoadingShell() {
  return (
    <article className="overflow-hidden rounded-xl border border-border bg-background">
      <Skeleton className="aspect-[4/4.5] w-full rounded-none sm:aspect-[4/4.1]" />
      <div className="space-y-3 p-3.5 sm:p-5">
        <Skeleton className="h-8 w-3/4" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-4/5" />
        <Skeleton className="mt-5 h-8 w-28" />
      </div>
    </article>
  );
}
