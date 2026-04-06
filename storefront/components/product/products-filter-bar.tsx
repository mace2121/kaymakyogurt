"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { Check, ChevronDown } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { cn } from "@/lib/utils";

type FilterOption = {
  label: string;
  value: string;
};

type ProductsFilterBarProps = {
  currentFilter: string;
  currentSort: string;
  filterOptions: FilterOption[];
  sortOptions: FilterOption[];
};

type OpenMenu = "filter" | "sort" | null;

function FilterDropdown({
  label,
  options,
  selectedValue,
  isOpen,
  onOpenChange,
  onSelect,
}: {
  label: string;
  options: FilterOption[];
  selectedValue: string;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onSelect: (value: string) => void;
}) {
  const dropdownRef = useRef<HTMLDivElement>(null);
  const selectedOption = options.find((option) => option.value === selectedValue) ?? options[0];

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    function handlePointerDown(event: PointerEvent) {
      if (!dropdownRef.current?.contains(event.target as Node)) {
        onOpenChange(false);
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [isOpen, onOpenChange]);

  return (
    <div ref={dropdownRef} className="relative min-w-0 flex-1">
      <button
        aria-expanded={isOpen}
        className={cn(
          "flex h-11 w-full items-center justify-between rounded-xl border border-border bg-card px-4 text-left text-sm text-foreground transition hover:bg-accent",
          isOpen && "bg-accent",
        )}
        onClick={() => onOpenChange(!isOpen)}
        type="button"
      >
        <span className="truncate">{selectedOption.label}</span>
        <ChevronDown
          className={cn("size-4 shrink-0 text-muted-foreground transition", isOpen && "rotate-180")}
        />
      </button>

      <div
        className={cn(
          "absolute left-0 top-full z-30 mt-2 w-full overflow-hidden rounded-xl border border-border bg-background shadow-lg transition",
          isOpen ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0",
        )}
      >
        <div className="max-h-72 overflow-y-auto p-2">
          {options.map((option) => {
            const active = option.value === selectedValue;

            return (
              <button
                key={`${label}-${option.value}`}
                className={cn(
                  "flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm transition",
                  active
                    ? "bg-accent text-foreground"
                    : "text-muted-foreground hover:bg-accent hover:text-foreground",
                )}
                onClick={() => {
                  onSelect(option.value);
                  onOpenChange(false);
                }}
                type="button"
              >
                <span className="truncate">{option.label}</span>
                {active ? <Check className="size-4 shrink-0" /> : null}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function ProductsFilterBar({
  currentFilter,
  currentSort,
  filterOptions,
  sortOptions,
}: ProductsFilterBarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [openMenu, setOpenMenu] = useState<OpenMenu>(null);
  const [, startTransition] = useTransition();

  function navigateWithValues(nextFilter: string, nextSort: string) {
    const params = new URLSearchParams(searchParams.toString());

    params.delete("category");
    params.delete("group");
    params.delete("sort");

    if (nextFilter.startsWith("category:")) {
      params.set("category", nextFilter.replace("category:", ""));
    } else if (nextFilter.startsWith("group:")) {
      params.set("group", nextFilter.replace("group:", ""));
    }

    if (nextSort) {
      params.set("sort", nextSort);
    }

    const query = params.toString();

    startTransition(() => {
      router.push(query ? `${pathname}?${query}` : pathname);
    });
  }

  return (
    <div
      className="flex items-center gap-2 rounded-xl border border-border bg-background p-2"
      data-testid="products-filter-bar"
    >
      <FilterDropdown
        isOpen={openMenu === "filter"}
        label="Filtre"
        onOpenChange={(open) => setOpenMenu(open ? "filter" : null)}
        onSelect={(value) => navigateWithValues(value, currentSort)}
        options={filterOptions}
        selectedValue={currentFilter}
      />

      <FilterDropdown
        isOpen={openMenu === "sort"}
        label="Sıralama"
        onOpenChange={(open) => setOpenMenu(open ? "sort" : null)}
        onSelect={(value) => navigateWithValues(currentFilter, value)}
        options={sortOptions}
        selectedValue={currentSort}
      />
    </div>
  );
}
