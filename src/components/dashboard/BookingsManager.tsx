"use client";

import { useMemo, useState, useTransition } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import type { BookingStatus } from "@prisma/client";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/Button";
import { BookingStatusBadge } from "./BookingStatusBadge";
import { updateBookingStatusAction } from "@/lib/actions/dashboard";
import type { DashboardBooking } from "@/lib/data/dashboard";

type Tab = "upcoming" | "past";

const ACTIONS: Record<BookingStatus, { status: BookingStatus; key: string; variant: "primary" | "outline" | "secondary" }[]> = {
  pending: [
    { status: "confirmed", key: "actionConfirm", variant: "primary" },
    { status: "cancelled", key: "actionCancel", variant: "outline" },
  ],
  confirmed: [
    { status: "completed", key: "actionComplete", variant: "primary" },
    { status: "noshow", key: "actionNoShow", variant: "secondary" },
    { status: "cancelled", key: "actionCancel", variant: "outline" },
  ],
  completed: [],
  cancelled: [],
  noshow: [],
};

export function BookingsManager({ bookings }: { bookings: DashboardBooking[] }) {
  const t = useTranslations("Dashboard");
  const locale = useLocale();
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("upcoming");
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  const dateFmt = useMemo(
    () =>
      new Intl.DateTimeFormat(locale, {
        weekday: "short",
        day: "numeric",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
      }),
    [locale]
  );

  const [now] = useState(() => Date.now());
  const { upcoming, past } = useMemo(() => {
    const up: DashboardBooking[] = [];
    const pa: DashboardBooking[] = [];
    for (const b of bookings) {
      // startsAt may arrive serialized as a string from the server.
      const starts = new Date(b.startsAt).getTime();
      if (starts >= now && b.status !== "cancelled" && b.status !== "completed" && b.status !== "noshow") {
        up.push(b);
      } else {
        pa.push(b);
      }
    }
    up.sort((a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime());
    return { upcoming: up, past: pa };
  }, [bookings, now]);

  const list = tab === "upcoming" ? upcoming : past;

  async function act(id: string, status: BookingStatus) {
    setPendingId(id);
    const res = await updateBookingStatusAction(id, status);
    setPendingId(null);
    if (res.success) startTransition(() => router.refresh());
  }

  return (
    <div>
      <h1 className="font-display mb-4 text-2xl font-semibold tracking-tight">{t("bookings")}</h1>

      <div className="mb-4 inline-flex rounded-full border border-border p-1">
        {(["upcoming", "past"] as Tab[]).map((tabKey) => (
          <button
            key={tabKey}
            onClick={() => setTab(tabKey)}
            className={cn(
              "rounded-full px-4 py-1.5 text-sm font-medium transition-colors",
              tab === tabKey ? "bg-accent text-accent-foreground" : "text-muted hover:text-accent"
            )}
          >
            {tabKey === "upcoming" ? t("tabUpcoming") : t("tabPast")}
          </button>
        ))}
      </div>

      {list.length === 0 ? (
        <p className="rounded-2xl border border-border bg-surface p-6 text-center text-sm text-muted">
          {t("noBookings")}
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {list.map((b) => {
            const actions = ACTIONS[b.status];
            return (
              <li key={b.id} className="rounded-2xl border border-border bg-surface p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-medium">{b.customerName}</p>
                      <BookingStatusBadge status={b.status} />
                    </div>
                    <p className="mt-0.5 text-sm text-muted">{b.customerPhone}</p>
                    <p className="mt-1 text-sm">
                      {b.service.name} · {b.service.price}₺ · {b.service.durationMinutes}
                      {t("min")}
                    </p>
                    <p className="text-sm text-muted">{dateFmt.format(new Date(b.startsAt))}</p>
                    {b.customerNote && (
                      <p className="mt-2 rounded-lg bg-foreground/5 p-2 text-sm text-muted">
                        “{b.customerNote}”
                      </p>
                    )}
                  </div>
                </div>

                {actions.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {actions.map((a) => (
                      <Button
                        key={a.status}
                        size="sm"
                        variant={a.variant}
                        disabled={pendingId === b.id}
                        onClick={() => act(b.id, a.status)}
                      >
                        {t(a.key)}
                      </Button>
                    ))}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
