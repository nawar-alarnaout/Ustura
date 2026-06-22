import { LogOut } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { getCurrentBarber } from "@/lib/auth";
import { signOutAction } from "@/lib/actions/auth";
import { DashboardNav } from "@/components/DashboardNav";

export default async function DashboardLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);

  const barber = await getCurrentBarber();
  if (!barber) {
    redirect({ href: "/login", locale });
    return null;
  }

  const t = await getTranslations("Dashboard");

  const items = [
    { href: "/dashboard", label: t("overview") },
    { href: "/dashboard/bookings", label: t("bookings") },
    { href: "/dashboard/availability", label: t("availability") },
    { href: "/dashboard/customers", label: t("customers") },
    { href: "/dashboard/profile", label: t("profile") },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs tracking-[0.18em] text-muted uppercase">{t("title")}</p>
          <p className="font-display text-xl font-semibold">{barber.fullName}</p>
        </div>
        <form action={signOutAction}>
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-full border border-border px-4 py-1.5 text-sm font-medium text-muted transition-colors hover:bg-accent/10 hover:text-accent"
          >
            <LogOut size={15} />
            {t("logout")}
          </button>
        </form>
      </div>

      <div className="flex flex-col gap-8 sm:flex-row">
        <DashboardNav items={items} />
        <div className="min-w-0 flex-1">{children}</div>
      </div>
    </div>
  );
}
