import { setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { getCurrentBarber } from "@/lib/auth";
import { getBarberCustomers } from "@/lib/data/dashboard";
import { CustomersManager } from "@/components/dashboard/CustomersManager";

export default async function DashboardCustomersPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);

  const barber = await getCurrentBarber();
  if (!barber) return null;

  const customers = await getBarberCustomers(barber.id);

  return <CustomersManager customers={customers} />;
}
