import { CheckCircle2 } from "lucide-react";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { Badge } from "@/components/ui/Badge";
import { buttonClasses } from "@/components/ui/Button";
import { getBookingConfirmation } from "@/lib/data/bookings";

const STATUS_VARIANT = {
  pending: "amber",
  confirmed: "green",
  completed: "green",
  cancelled: "gray",
  noshow: "gray",
} as const;

export default async function BookingConfirmationPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  setRequestLocale(locale as Locale);

  const booking = await getBookingConfirmation(id);
  if (!booking) notFound();

  const t = await getTranslations("Confirmation");
  const tCommon = await getTranslations("Common");

  const dateTimeLabel = new Intl.DateTimeFormat(locale, {
    weekday: "long",
    day: "numeric",
    month: "long",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(`${booking.slot.date}T${booking.slot.startTime}`));

  const statusKey = `status${booking.status.charAt(0).toUpperCase()}${booking.status.slice(1)}` as
    | "statusPending"
    | "statusConfirmed"
    | "statusCompleted"
    | "statusCancelled"
    | "statusNoshow";

  return (
    <div className="mx-auto max-w-lg px-4 py-12 sm:px-6">
      <div className="flex flex-col items-center text-center">
        <CheckCircle2 size={48} className="text-emerald-500" />
        <h1 className="font-display mt-4 text-2xl font-semibold tracking-tight">{t("title")}</h1>
        <p className="mt-2 text-sm text-muted">{t("subtitle")}</p>
      </div>

      <div className="mt-8 rounded-2xl border border-border bg-surface p-6">
        <div className="mb-4 flex items-center justify-between">
          <span className="text-sm text-muted">{t("reference")}</span>
          <span className="font-mono text-sm">{booking.id}</span>
        </div>

        <dl className="flex flex-col gap-3 text-sm">
          <div className="flex items-center justify-between">
            <dt className="text-muted">{t("status")}</dt>
            <dd>
              <Badge variant={STATUS_VARIANT[booking.status]}>{t(statusKey)}</Badge>
            </dd>
          </div>
          <div className="flex items-center justify-between">
            <dt className="text-muted">{t("barber")}</dt>
            <dd className="font-medium">{booking.barber.fullName}</dd>
          </div>
          <div className="flex items-center justify-between">
            <dt className="text-muted">{t("service")}</dt>
            <dd className="font-medium">{booking.service.name}</dd>
          </div>
          <div className="flex items-center justify-between">
            <dt className="text-muted">{t("dateTime")}</dt>
            <dd className="font-medium">{dateTimeLabel}</dd>
          </div>
          <div className="flex items-center justify-between">
            <dt className="text-muted">{t("duration")}</dt>
            <dd className="font-medium">
              {booking.service.durationMinutes} {tCommon("minutes")}
            </dd>
          </div>
          <div className="flex items-center justify-between">
            <dt className="text-muted">{t("price")}</dt>
            <dd className="font-medium">
              {booking.service.price} {tCommon("currency")}
            </dd>
          </div>
          <div className="flex items-center justify-between">
            <dt className="text-muted">{t("customer")}</dt>
            <dd className="text-end font-medium">
              {booking.customerName}
              <br />
              {booking.customerPhone}
            </dd>
          </div>
          {booking.customerNote && (
            <div className="flex items-center justify-between">
              <dt className="text-muted">{t("note")}</dt>
              <dd className="text-end font-medium">{booking.customerNote}</dd>
            </div>
          )}
        </dl>
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
        <Link href={`/barbers/${booking.barber.shareSlug}`} className={buttonClasses("outline", "md")}>
          {t("backToProfile")}
        </Link>
        <Link href="/barbers" className={buttonClasses("primary", "md")}>
          {t("browseMore")}
        </Link>
      </div>
    </div>
  );
}
