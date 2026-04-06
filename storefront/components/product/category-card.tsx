import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import type { Category } from "@/lib/types";

export function CategoryCard({ category }: { category: Category }) {
  return (
    <Link
      className="group rounded-xl border border-border bg-background p-5 transition hover:-translate-y-1 hover:border-foreground/20 hover:shadow-lg"
      href={`/kategori/${category.slug}`}
    >
      <div className="flex items-start justify-between gap-4">
        <Badge>{category.eyebrow}</Badge>
        <ArrowUpRight className="size-4 text-muted-foreground transition group-hover:text-foreground" />
      </div>
      <div className="mt-5 space-y-2">
        <h3 className="font-serif text-3xl font-semibold">{category.name}</h3>
        <p className="text-sm leading-7 text-muted-foreground">{category.description}</p>
      </div>
    </Link>
  );
}
