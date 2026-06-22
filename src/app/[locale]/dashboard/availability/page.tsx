import { setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { getCurrentBarber } from "@/lib/auth";
import { getBarberAvailabilitySlots } from "@/lib/data/dashboard";
import { AvailabilityManager } from "@/components/dashboard/AvailabilityManager";
import type { WorkingHours } from "@/lib/slots";

export default async function DashboardAvailabilityPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);

  const barber = await getCurrentBarber();
  if (!barber) return null;

  const slots = await getBarberAvailabilitySlots(barber.id);

  return (
    <AvailabilityManager
      workingHours={barber.workingHours as unknown as WorkingHours}
      slots={slots}
    />
  );
}
