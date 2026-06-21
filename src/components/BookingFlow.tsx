"use client";

import { useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { ServiceCard, type ServiceCardData } from "./ServiceCard";
import { BookingCalendar, type CalendarSlot } from "./BookingCalendar";
import { Input, Label, Textarea } from "./ui/Input";
import { Button } from "./ui/Button";
import { createBookingAction } from "@/lib/actions/booking";

export function BookingFlow({
  barberId,
  services,
  slots,
  isPaused,
}: {
  barberId: string;
  services: ServiceCardData[];
  slots: CalendarSlot[];
  isPaused: boolean;
}) {
  const t = useTranslations("Booking");
  const tCommon = useTranslations("Common");
  const tProfile = useTranslations("BarberProfile");
  const locale = useLocale();
  const router = useRouter();

  const [selectedService, setSelectedService] = useState<ServiceCardData | null>(
    services[0] ?? null
  );
  const [selectedSlot, setSelectedSlot] = useState<CalendarSlot | null>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const dateTimeLabel = useMemo(() => {
    if (!selectedSlot) return null;
    const date = new Date(`${selectedSlot.date}T${selectedSlot.startTime}`);
    return new Intl.DateTimeFormat(locale, {
      weekday: "short",
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    }).format(date);
  }, [selectedSlot, locale]);

  if (isPaused) {
    return (
      <p className="rounded-2xl border border-border p-6 text-center text-muted">
        {tProfile("pausedNotice")}
      </p>
    );
  }

  if (services.length === 0) {
    return (
      <p className="rounded-2xl border border-border p-6 text-center text-muted">
        {tProfile("noServices")}
      </p>
    );
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!selectedService || !selectedSlot) {
      setError(t("missingSlot"));
      return;
    }
    if (!name.trim() || !phone.trim()) {
      setError(t("missingFields"));
      return;
    }

    setSubmitting(true);
    const result = await createBookingAction({
      barberId,
      serviceId: selectedService.id,
      slotId: selectedSlot.id,
      customerName: name,
      customerPhone: phone,
      customerNote: note,
    });
    setSubmitting(false);

    if (result.success && result.bookingId) {
      router.push(`/booking/confirm/${result.bookingId}`);
      return;
    }

    if (result.error === "missingFields") setError(t("missingFields"));
    else if (result.error === "missingSlot") setError(t("missingSlot"));
    else setError(t("submitError"));
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-8">
      <div>
        <h3 className="mb-3 font-semibold">{t("step1")}</h3>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {services.map((service) => (
            <ServiceCard
              key={service.id}
              service={service}
              selected={selectedService?.id === service.id}
              onSelect={setSelectedService}
            />
          ))}
        </div>
      </div>

      <div>
        <h3 className="mb-3 font-semibold">{t("step2")}</h3>
        <BookingCalendar slots={slots} selectedSlotId={selectedSlot?.id ?? null} onSelect={setSelectedSlot} />
      </div>

      <div>
        <h3 className="mb-3 font-semibold">{t("step3")}</h3>
        <div className="flex flex-col gap-4 sm:max-w-md">
          <div>
            <Label htmlFor="customerName">{t("yourName")}</Label>
            <Input
              id="customerName"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t("yourNamePlaceholder")}
              required
            />
          </div>
          <div>
            <Label htmlFor="customerPhone">{t("yourPhone")}</Label>
            <Input
              id="customerPhone"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder={t("yourPhonePlaceholder")}
              required
            />
          </div>
          <div>
            <Label htmlFor="customerNote">{t("note")}</Label>
            <Textarea
              id="customerNote"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={t("notePlaceholder")}
              rows={3}
            />
          </div>
        </div>
      </div>

      {(selectedService || selectedSlot) && (
        <div className="rounded-2xl border border-border bg-surface p-4">
          <h4 className="mb-2 font-semibold">{t("summary")}</h4>
          <dl className="grid grid-cols-2 gap-2 text-sm sm:max-w-md">
            {selectedService && (
              <>
                <dt className="text-muted">{t("service")}</dt>
                <dd>{selectedService.name}</dd>
                <dt className="text-muted">{t("duration")}</dt>
                <dd>
                  {selectedService.durationMinutes} {tCommon("minutes")}
                </dd>
                <dt className="text-muted">{t("price")}</dt>
                <dd>
                  {selectedService.price} {tCommon("currency")}
                </dd>
              </>
            )}
            {dateTimeLabel && (
              <>
                <dt className="text-muted">{t("dateTime")}</dt>
                <dd>{dateTimeLabel}</dd>
              </>
            )}
          </dl>
        </div>
      )}

      {error && <p className="text-sm text-rose-600 dark:text-rose-400">{error}</p>}

      <Button type="submit" size="lg" disabled={submitting} className="self-start">
        {submitting ? t("submitting") : t("confirmButton")}
      </Button>
    </form>
  );
}
