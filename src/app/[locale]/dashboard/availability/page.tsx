import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";

export default async function DashboardAvailabilityPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);

  const t = await getTranslations("Dashboard");

  return (
    <div>
      <h1 className="font-display text-2xl font-semibold tracking-tight">{t("availability")}</h1>
      <p className="mt-2 text-muted">{t("comingSoon")}</p>
    </div>
  );
}
