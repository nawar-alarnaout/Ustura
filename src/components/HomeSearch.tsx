"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Search } from "lucide-react";
import { useRouter } from "@/i18n/navigation";

export function HomeSearch() {
  const t = useTranslations("Home");
  const router = useRouter();
  const [query, setQuery] = useState("");

  function onSubmit(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    const params = query.trim() ? `?q=${encodeURIComponent(query.trim())}` : "";
    router.push(`/barbers${params}`);
  }

  return (
    <form onSubmit={onSubmit} className="relative w-full max-w-xl">
      <Search
        size={18}
        aria-hidden
        className="pointer-events-none absolute start-5 top-1/2 -translate-y-1/2 text-muted"
      />
      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={t("searchPlaceholder")}
        className="w-full rounded-full border border-border bg-surface/90 py-4 ps-12 pe-32 text-sm text-foreground shadow-lg shadow-black/10 outline-none backdrop-blur placeholder:text-muted focus:border-accent"
      />
      <button
        type="submit"
        className="absolute end-2 top-1/2 -translate-y-1/2 rounded-full bg-accent px-5 py-2.5 text-sm font-medium text-accent-foreground transition-[filter] hover:brightness-110"
      >
        {t("searchButton")}
      </button>
    </form>
  );
}
