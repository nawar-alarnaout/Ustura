import { CalendarCheck, Smile, UserSearch } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { HeroVideo } from "@/components/HeroVideo";
import { HomeSearch } from "@/components/HomeSearch";
import { BarberCard } from "@/components/BarberCard";
import { buttonClasses } from "@/components/ui/Button";
import { getRankedBarberCards } from "@/lib/data/barbers";

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);

  const t = await getTranslations("Home");
  const tCommon = await getTranslations("Common");

  const topBarbers = (await getRankedBarberCards({ sort: "rating" })).slice(0, 3);

  const steps = [
    { icon: UserSearch, title: t("step1Title"), desc: t("step1Desc") },
    { icon: CalendarCheck, title: t("step2Title"), desc: t("step2Desc") },
    { icon: Smile, title: t("step3Title"), desc: t("step3Desc") },
  ];

  return (
    <div>
      <section className="relative overflow-hidden border-b border-border">
        <HeroVideo className="-z-20" />
        {/* Darken the media for text contrast and blend it into the page below. */}
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-background/70 via-background/75 to-background" />
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,_var(--accent)_0%,_transparent_60%)] opacity-[0.10]" />
        <div className="relative mx-auto flex max-w-6xl flex-col items-center gap-6 px-4 py-24 text-center sm:px-6 sm:py-36">
          <span className="flex items-center gap-3 text-xs font-medium tracking-[0.25em] text-accent uppercase">
            <span className="h-px w-8 bg-accent/50" />
            Est. Craftsmanship
            <span className="h-px w-8 bg-accent/50" />
          </span>
          <h1 className="font-display max-w-2xl text-4xl font-semibold tracking-tight sm:text-6xl">
            {t("heroTitle")}
          </h1>
          <p className="max-w-xl text-muted">{t("heroSubtitle")}</p>
          <HomeSearch />
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="mb-6 flex items-end justify-between">
          <div>
            <h2 className="font-display text-2xl font-semibold">{t("topRatedTitle")}</h2>
            <p className="text-sm text-muted">{t("topRatedSubtitle")}</p>
          </div>
          <Link href="/barbers" className="text-sm font-medium text-accent hover:underline">
            {tCommon("viewAll")}
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {topBarbers.map((barber) => (
            <BarberCard key={barber.id} barber={barber} />
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <h2 className="font-display mb-8 text-center text-2xl font-semibold">{t("howItWorksTitle")}</h2>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
          {steps.map((step, i) => (
            <div key={i} className="flex flex-col items-center gap-3 rounded-2xl border border-border bg-surface p-6 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-accent/15 text-accent">
                <step.icon size={24} />
              </div>
              <h3 className="font-semibold">{step.title}</h3>
              <p className="text-sm text-muted">{step.desc}</p>
            </div>
          ))}
        </div>
        <div className="mt-8 flex justify-center">
          <Link href="/barbers" className={buttonClasses("primary", "lg")}>
            {tCommon("viewAll")}
          </Link>
        </div>
      </section>
    </div>
  );
}
