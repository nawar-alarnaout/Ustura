"use client";

import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { useRouter, usePathname } from "@/i18n/navigation";
import { SPECIALTY_TAGS } from "@/lib/tags";
import { cn } from "@/lib/cn";

const selectClasses =
  "rounded-full border border-border bg-surface px-4 py-2 text-sm text-foreground outline-none transition-colors focus:border-accent";

export function BarberFiltersBar({ cities, districts }: { cities: string[]; districts: string[] }) {
  const t = useTranslations("Barbers");
  const tTags = useTranslations("Tags");
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const city = searchParams.get("city") ?? "";
  const district = searchParams.get("district") ?? "";
  const sort = searchParams.get("sort") ?? "rating";
  const selectedTags = (searchParams.get("tags") ?? "").split(",").filter(Boolean);
  const hasFilters = Boolean(city || district || selectedTags.length > 0 || searchParams.get("q"));

  function updateParams(updates: Record<string, string | null>) {
    const params = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(updates)) {
      if (value === null || value === "") params.delete(key);
      else params.set(key, value);
    }
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname);
  }

  function toggleTag(tag: string) {
    const next = selectedTags.includes(tag)
      ? selectedTags.filter((t) => t !== tag)
      : [...selectedTags, tag];
    updateParams({ tags: next.length ? next.join(",") : null });
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <select
          value={city}
          onChange={(e) => updateParams({ city: e.target.value || null, district: null })}
          className={selectClasses}
          aria-label={t("filterCity")}
        >
          <option value="">{t("allCities")}</option>
          {cities.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        <select
          value={district}
          onChange={(e) => updateParams({ district: e.target.value || null })}
          className={selectClasses}
          aria-label={t("filterDistrict")}
        >
          <option value="">{t("allDistricts")}</option>
          {districts.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>

        <select
          value={sort}
          onChange={(e) => updateParams({ sort: e.target.value })}
          className={selectClasses}
          aria-label={t("sortBy")}
        >
          <option value="rating">{t("sortRating")}</option>
          <option value="bookings">{t("sortBookings")}</option>
          <option value="newest">{t("sortNewest")}</option>
        </select>

        {hasFilters && (
          <button
            onClick={() => router.replace(pathname)}
            className="text-sm font-medium text-accent hover:underline"
          >
            {t("clearFilters")}
          </button>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        {SPECIALTY_TAGS.map((tag) => (
          <button
            key={tag}
            onClick={() => toggleTag(tag)}
            className={cn(
              "rounded-full border px-3 py-1.5 text-sm transition-colors",
              selectedTags.includes(tag)
                ? "border-accent bg-accent text-accent-foreground"
                : "border-border hover:bg-accent/10"
            )}
          >
            {tTags(tag)}
          </button>
        ))}
      </div>
    </div>
  );
}
