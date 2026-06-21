import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { BarberCard } from "@/components/BarberCard";
import { BarberFiltersBar } from "@/components/BarberFiltersBar";
import { getFilterOptions, getRankedBarberCards, type BarberSort } from "@/lib/data/barbers";

export default async function BarbersPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ city?: string; district?: string; tags?: string; sort?: string; q?: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);

  const sp = await searchParams;
  const t = await getTranslations("Barbers");

  const tags = sp.tags ? sp.tags.split(",").filter(Boolean) : undefined;
  const sort = (sp.sort as BarberSort) ?? "rating";

  const [barbers, filterOptions] = await Promise.all([
    getRankedBarberCards({ city: sp.city, district: sp.district, tags, sort, q: sp.q }),
    getFilterOptions(),
  ]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="mb-6">
        <h1 className="font-display text-3xl font-semibold tracking-tight">{t("title")}</h1>
        <p className="mt-1 text-muted">{t("subtitle")}</p>
      </div>

      <div className="mb-6">
        <BarberFiltersBar cities={filterOptions.cities} districts={filterOptions.districts} />
      </div>

      <p className="mb-4 text-sm text-muted">{t("resultsCount", { count: barbers.length })}</p>

      {barbers.length === 0 ? (
        <p className="rounded-2xl border border-border bg-surface p-8 text-center text-muted">
          {t("noResults")}
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {barbers.map((barber) => (
            <BarberCard key={barber.id} barber={barber} />
          ))}
        </div>
      )}
    </div>
  );
}
