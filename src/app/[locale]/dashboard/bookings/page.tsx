import { setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { getCurrentBarber } from "@/lib/auth";
import { getBarberBookings } from "@/lib/data/dashboard";
import { BookingsManager } from "@/components/dashboard/BookingsManager";

export default async function DashboardBookingsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);

  const barber = await getCurrentBarber();
  if (!barber) return null;

  const bookings = await getBarberBookings(barber.id);

  return <BookingsManager bookings={bookings} />;
}
