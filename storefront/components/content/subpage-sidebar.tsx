"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import type { StorefrontSubpageSidebarSettings } from "@/lib/medusa/types";
import { cn } from "@/lib/utils";

type SubpageSidebarProps = {
  settings: StorefrontSubpageSidebarSettings;
};

export function SubpageSidebar({ settings }: SubpageSidebarProps) {
  const pathname = usePathname();

  return (
    <aside className="lg:sticky lg:top-28">
      <div className="rounded-xl border border-border bg-background p-3">
        <div className="space-y-4">
          {settings.groups.map((group, groupIndex) => (
            <div
              key={`subpage-group-${groupIndex}`}
              className={cn(groupIndex > 0 && "border-t border-border pt-4")}
            >
              <div className="space-y-1">
                {group.items.map((item) => {
                  const isActive = pathname === item.href;

                  return (
                    <Link
                      key={item.href}
                      className={cn(
                        "flex rounded-xl px-3 py-3 text-sm font-medium transition",
                        isActive
                          ? "bg-accent text-foreground"
                          : "text-muted-foreground hover:bg-accent hover:text-foreground",
                      )}
                      href={item.href}
                    >
                      {item.label}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </aside>
  );
}
