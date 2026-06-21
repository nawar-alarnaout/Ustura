"use client";

import { useLocale } from "next-intl";
import { Globe } from "lucide-react";
import { usePathname, useRouter } from "@/i18n/navigation";
import { routing, localeNames, type Locale } from "@/i18n/routing";

export function LocaleSwitcher() {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();

  function onChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const nextLocale = e.target.value as Locale;
    router.replace(pathname, { locale: nextLocale });
  }

  return (
    <div className="relative inline-flex items-center">
      <Globe
        size={16}
        className="pointer-events-none absolute start-2 text-muted"
      />
      <select
        value={locale}
        onChange={onChange}
        aria-label="Language"
        className="appearance-none rounded-full border border-border bg-transparent py-1.5 ps-7 pe-3 text-sm text-foreground transition-colors hover:bg-accent/10"
      >
        {routing.locales.map((l) => (
          <option key={l} value={l}>
            {localeNames[l]}
          </option>
        ))}
      </select>
    </div>
  );
}
