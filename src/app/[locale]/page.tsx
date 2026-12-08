import { ArrowRight, CalendarCheck, Scissors, Smile, UserSearch } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { HeroVideo } from "@/components/HeroVideo";
import { HomeSearch } from "@/components/HomeSearch";
import { BarberCard } from "@/components/BarberCard";
import { buttonClasses } from "@/components/ui/Button";
import { getHomeStats, getRankedBarberCards } from "@/lib/data/barbers";

const POPULAR_TAGS = ["fade", "beard", "turkishShave", "hotTowel", "kidsCut"] as const;

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);

  const t = await getTranslations("Home");
  const tCommon = await getTranslations("Common");
  const tTags = await getTranslations("Tags");

  const [allTopBarbers, stats] = await Promise.all([
    getRankedBarberCards({ sort: "rating" }),
    getHomeStats(),
  ]);
  const topBarbers = allTopBarbers.slice(0, 3);

  const numberFormat = new Intl.NumberFormat(locale);
  const heroStats = [
    { value: numberFormat.format(stats.barbers), label: t("statsBarbers") },
    { value: numberFormat.format(stats.completedBookings), label: t("statsBookings") },
    {
      value: stats.avgRating > 0 ? `${stats.avgRating.toFixed(1)} ★` : "—",
      label: t("statsRating"),
    },
  ];

  const steps = [
    { icon: UserSearch, title: t("step1Title"), desc: t("step1Desc") },
    { icon: CalendarCheck, title: t("step2Title"), desc: t("step2Desc") },
    { icon: Smile, title: t("step3Title"), desc: t("step3Desc") },
  ];

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-border">
        <HeroVideo className="-z-20" />
        {/* Darken the media for text contrast and blend it into the page below. */}
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-background/75 via-background/70 to-background" />
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,_var(--accent)_0%,_transparent_60%)] opacity-[0.10]" />

        <div className="relative mx-auto max-w-6xl px-4 pt-24 pb-14 sm:px-6 sm:pt-36 sm:pb-16">
          <div className="flex flex-col items-center gap-6 text-center">
            <span className="flex items-center gap-3 text-xs font-medium tracking-[0.25em] text-accent uppercase">
              <span className="h-px w-8 bg-accent/50" />
              Est. Craftsmanship
              <span className="h-px w-8 bg-accent/50" />
            </span>
            <h1 className="font-display max-w-3xl text-balance text-4xl font-semibold tracking-tight sm:text-6xl lg:text-7xl">
              {t("heroTitle")}
            </h1>
            <p className="max-w-xl text-balance text-muted sm:text-lg">{t("heroSubtitle")}</p>

            <HomeSearch />

            {/* Popular specialty shortcuts — deep-link into the pre-filtered browse page. */}
            <div className="flex flex-wrap items-center justify-center gap-2">
              <span className="text-xs text-muted uppercase tracking-[0.15em]">
                {t("popularSearches")}
              </span>
              {POPULAR_TAGS.map((tag) => (
                <Link
                  key={tag}
                  href={`/barbers?tags=${tag}`}
                  className="rounded-full border border-border bg-surface/60 px-3.5 py-1.5 text-xs font-medium text-foreground/80 backdrop-blur transition-colors hover:border-accent/50 hover:text-accent"
                >
                  {tTags(tag)}
                </Link>
              ))}
            </div>
          </div>

          {/* Live platform numbers */}
          <dl className="mt-14 grid grid-cols-3 divide-x divide-border border-t border-border pt-8 sm:mt-20">
            {heroStats.map((stat) => (
              <div key={stat.label} className="flex flex-col items-center gap-1 px-2 text-center">
                <dd className="font-display text-2xl font-semibold text-accent sm:text-4xl">
                  {stat.value}
                </dd>
                <dt className="text-xs text-muted sm:text-sm">{stat.label}</dt>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Top rated barbers */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="mb-2 flex items-center gap-2 text-xs font-medium tracking-[0.2em] text-accent uppercase">
              <span className="h-px w-6 bg-accent/50" />
              {t("topRatedSubtitle")}
            </span>
            <h2 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
              {t("topRatedTitle")}
            </h2>
          </div>
          <Link href="/barbers" className={buttonClasses("outline", "md", "group")}>
            {tCommon("viewAll")}
            <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5" />
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {topBarbers.map((barber) => (
            <BarberCard key={barber.id} barber={barber} />
          ))}
        </div>
      </section>

      {/* How it works — numbered editorial steps */}
      <section className="border-y border-border bg-surface/50">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
          <div className="mb-12 text-center">
            <span className="mb-2 inline-flex items-center gap-3 text-xs font-medium tracking-[0.2em] text-accent uppercase">
              <span className="h-px w-6 bg-accent/50" />
              Ustura
              <span className="h-px w-6 bg-accent/50" />
            </span>
            <h2 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
              {t("howItWorksTitle")}
            </h2>
          </div>

          <ol className="grid grid-cols-1 gap-10 sm:grid-cols-3 sm:gap-8">
            {steps.map((step, i) => (
              <li key={i} className="flex flex-col gap-4">
                <div className="flex items-center gap-4">
                  <span className="font-display text-4xl font-semibold text-accent/90">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="h-px flex-1 bg-border" />
                  <span className="flex h-11 w-11 items-center justify-center rounded-full border border-accent/30 bg-accent/10 text-accent">
                    <step.icon size={20} />
                  </span>
                </div>
                <h3 className="text-lg font-semibold">{step.title}</h3>
                <p className="text-sm leading-relaxed text-muted">{step.desc}</p>
              </li>
            ))}
          </ol>

          <div className="mt-12 flex justify-center">
            <Link href="/barbers" className={buttonClasses("primary", "lg")}>
              {tCommon("viewAll")}
            </Link>
          </div>
        </div>
      </section>

      {/* Barber recruitment CTA */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <div className="relative overflow-hidden rounded-3xl border border-accent/25 bg-gradient-to-br from-accent/15 via-surface to-surface px-6 py-12 sm:px-14 sm:py-16">
          <Scissors
            aria-hidden
            className="absolute -top-6 -end-6 h-40 w-40 rotate-12 text-accent/10 sm:h-56 sm:w-56"
          />
          <div className="relative flex max-w-xl flex-col items-start gap-4">
            <span className="text-xs font-medium tracking-[0.25em] text-accent uppercase">
              {t("ctaEyebrow")}
            </span>
            <h2 className="font-display text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
              {t("ctaTitle")}
            </h2>
            <p className="text-muted">{t("ctaDesc")}</p>
            <div className="mt-2 flex flex-wrap gap-3">
              <Link href="/signup" className={buttonClasses("primary", "lg")}>
                {t("ctaPrimary")}
              </Link>
              <Link href="/login" className={buttonClasses("outline", "lg")}>
                {t("ctaSecondary")}
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
