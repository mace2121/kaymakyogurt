import type { HTMLAttributes } from "react";

import { cn } from "@/lib/utils";

export function Badge({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "inline-flex items-center rounded-xl border border-border bg-muted px-3 py-1 text-xs font-semibold tracking-wide text-muted-foreground",
        className,
      )}
      {...props}
    />
  );
}
