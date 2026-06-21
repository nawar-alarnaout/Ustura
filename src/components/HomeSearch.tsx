"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Search } from "lucide-react";
import { useRouter } from "@/i18n/navigation";
import { buttonClasses } from "./ui/Button";

export function HomeSearch() {
  const t = useTranslations("Home");
  const router = useRouter();
  const [query, setQuery] = useState("");

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const params = query.trim() ? `?q=${encodeURIComponent(query.trim())}` : "";
    router.push(`/barbers${params}`);
  }

  return (
    <form onSubmit={onSubmit} className="flex w-full max-w-xl flex-col gap-2 sm:flex-row">
      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={t("searchPlaceholder")}
        className="w-full rounded-full border border-border bg-surface/80 px-5 py-3 text-sm text-foreground outline-none placeholder:text-muted focus:border-accent"
      />
      <button type="submit" className={buttonClasses("primary", "lg", "shrink-0")}>
        <Search size={18} />
        {t("searchButton")}
      </button>
    </form>
  );
}
