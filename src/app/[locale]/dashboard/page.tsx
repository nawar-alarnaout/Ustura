import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { getCurrentBarber } from "@/lib/auth";
import { getDashboardOverview } from "@/lib/data/dashboard";
import { StatCard } from "@/components/dashboard/StatCard";
import { BookingStatusBadge } from "@/components/dashboard/BookingStatusBadge";

export default async function DashboardPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);

  const barber = await getCurrentBarber();
  if (!barber) return null;

  const t = await getTranslations("Dashboard");
  const tCommon = await getTranslations("Common");
  const overview = await getDashboardOverview(barber.id);

  const dateFmt = new Intl.DateTimeFormat(locale, {
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div className="flex flex-col gap-8">
      <section>
        <h1 className="font-display mb-4 text-2xl font-semibold tracking-tight">{t("overview")}</h1>
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
          <StatCard label={t("statToday")} value={overview.todayCount} />
          <StatCard label={t("statPending")} value={overview.pendingCount} />
          <StatCard label={t("statUpcoming")} value={overview.upcomingCount} />
          <StatCard
            label={t("statRevenue")}
            value={`${overview.monthRevenue} ${tCommon("currency")}`}
            hint={t("completedThisMonth", { count: overview.monthCompletedCount })}
          />
          <StatCard
            label={t("statRating")}
            value={overview.avgRating ? overview.avgRating.toFixed(1) : "—"}
            hint={tCommon("reviewsCount", { count: overview.reviewCount })}
          />
          <StatCard label={t("statFavorites")} value={overview.favoritesCount} />
        </div>
      </section>

      <section>
        <h2 className="font-display mb-3 text-lg font-semibold">{t("recentBookings")}</h2>
        {overview.recent.length === 0 ? (
          <p className="rounded-2xl border border-border bg-surface p-6 text-center text-sm text-muted">
            {t("noRecent")}
          </p>
        ) : (
          <ul className="flex flex-col gap-2">
            {overview.recent.map((b) => (
              <li
                key={b.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-surface p-4"
              >
                <div className="min-w-0">
                  <p className="truncate font-medium">{b.customerName}</p>
                  <p className="text-sm text-muted">
                    {b.service.name} · {dateFmt.format(b.startsAt)}
                  </p>
                </div>
                <BookingStatusBadge status={b.status} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
