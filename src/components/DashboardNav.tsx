"use client";

import { usePathname, Link } from "@/i18n/navigation";
import { cn } from "@/lib/cn";

export interface DashboardNavItem {
  href: string;
  label: string;
}

export function DashboardNav({ items }: { items: DashboardNavItem[] }) {
  const pathname = usePathname();

  return (
    <nav className="flex shrink-0 flex-row gap-2 overflow-x-auto sm:w-48 sm:flex-col">
      {items.map((item) => {
        const active =
          item.href === "/dashboard"
            ? pathname === "/dashboard"
            : pathname.startsWith(item.href);

        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "rounded-full px-4 py-2 text-sm font-medium whitespace-nowrap transition-colors sm:rounded-lg",
              active
                ? "bg-accent/15 text-accent"
                : "text-muted hover:bg-accent/10 hover:text-accent"
            )}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
