"use client";

import { useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/Button";
import {
  toggleSlotBlockedAction,
  updateWorkingHoursAction,
} from "@/lib/actions/dashboard";
import type { WorkingHours, WeekdayKey } from "@/lib/slots";
import type { DashboardSlot } from "@/lib/data/dashboard";

const DAY_ORDER: WeekdayKey[] = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];

export function AvailabilityManager({
  workingHours,
  slots,
}: {
  workingHours: WorkingHours;
  slots: DashboardSlot[];
}) {
  const t = useTranslations("Dashboard");
  const tDays = useTranslations("Days");
  const locale = useLocale();
  const router = useRouter();

  const [hours, setHours] = useState<WorkingHours>(workingHours);
  const [savingHours, setSavingHours] = useState(false);
  const [savedHours, setSavedHours] = useState(false);
  const [pendingSlot, setPendingSlot] = useState<string | null>(null);

  const dates = useMemo(() => Array.from(new Set(slots.map((s) => s.date))), [slots]);
  const [selectedDate, setSelectedDate] = useState(dates[0] ?? "");
  const daySlots = slots.filter((s) => s.date === selectedDate);

  const dayLabelFmt = useMemo(
    () => new Intl.DateTimeFormat(locale, { weekday: "short", day: "numeric", month: "short" }),
    [locale]
  );

  function setDay(day: WeekdayKey, patch: Partial<WorkingHours[WeekdayKey]>) {
    setHours((h) => ({ ...h, [day]: { ...h[day], ...patch } }));
    setSavedHours(false);
  }

  async function saveHours() {
    setSavingHours(true);
    const res = await updateWorkingHoursAction(hours);
    setSavingHours(false);
    if (res.success) {
      setSavedHours(true);
      router.refresh();
    }
  }

  async function toggleSlot(id: string) {
    setPendingSlot(id);
    const res = await toggleSlotBlockedAction(id);
    setPendingSlot(null);
    if (res.success) router.refresh();
  }

  return (
    <div className="flex flex-col gap-10">
      {/* Working hours */}
      <section>
        <h1 className="font-display mb-1 text-2xl font-semibold tracking-tight">{t("availability")}</h1>
        <p className="mb-4 text-sm text-muted">{t("workingHoursDesc")}</p>

        <div className="flex flex-col gap-2">
          {DAY_ORDER.map((day) => {
            const d = hours[day];
            return (
              <div
                key={day}
                className="flex flex-wrap items-center gap-3 rounded-xl border border-border bg-surface p-3"
              >
                <span className="w-24 text-sm font-medium">{tDays(day)}</span>
                <label className="flex items-center gap-2 text-sm text-muted">
                  <input
                    type="checkbox"
                    checked={!d.closed}
                    onChange={(e) => setDay(day, { closed: !e.target.checked })}
                    className="accent-[var(--accent)]"
                  />
                  {d.closed ? t("closed") : t("open")}
                </label>
                {!d.closed && (
                  <div className="flex items-center gap-2 text-sm">
                    <input
                      type="time"
                      value={d.open}
                      onChange={(e) => setDay(day, { open: e.target.value })}
                      className="rounded-lg border border-border bg-transparent px-2 py-1 text-foreground outline-none focus:border-accent"
                    />
                    <span className="text-muted">–</span>
                    <input
                      type="time"
                      value={d.close}
                      onChange={(e) => setDay(day, { close: e.target.value })}
                      className="rounded-lg border border-border bg-transparent px-2 py-1 text-foreground outline-none focus:border-accent"
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-4 flex items-center gap-3">
          <Button onClick={saveHours} disabled={savingHours}>
            {savingHours ? t("saving") : t("saveHours")}
          </Button>
          {savedHours && <span className="text-sm text-emerald-600 dark:text-emerald-400">{t("saved")}</span>}
        </div>
      </section>

      {/* Slot blocking */}
      <section>
        <h2 className="font-display mb-1 text-lg font-semibold">{t("slotsTitle")}</h2>
        <p className="mb-3 text-sm text-muted">{t("slotsDesc")}</p>

        <div className="mb-3 flex flex-wrap gap-3 text-xs text-muted">
          <span className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded bg-emerald-500" /> {t("available")}
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded border border-dashed border-foreground/40" /> {t("blocked")}
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded bg-foreground/20" /> {t("booked")}
          </span>
        </div>

        <div className="-mx-1 mb-3 flex gap-2 overflow-x-auto px-1 pb-2">
          {dates.map((date) => (
            <button
              key={date}
              onClick={() => setSelectedDate(date)}
              className={cn(
                "shrink-0 rounded-xl border px-3 py-2 text-sm transition-colors",
                date === selectedDate
                  ? "border-accent bg-accent text-accent-foreground"
                  : "border-border hover:bg-accent/10"
              )}
            >
              {dayLabelFmt.format(new Date(`${date}T00:00:00`))}
            </button>
          ))}
        </div>

        {daySlots.length === 0 ? (
          <p className="rounded-2xl border border-border bg-surface p-6 text-center text-sm text-muted">
            {t("noSlotsForDay")}
          </p>
        ) : (
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-5">
            {daySlots.map((s) => {
              if (s.hasBooking) {
                return (
                  <span
                    key={s.id}
                    className="cursor-not-allowed rounded-lg bg-foreground/15 px-2 py-2 text-center text-sm font-medium text-muted"
                    title={t("booked")}
                  >
                    {s.startTime}
                  </span>
                );
              }
              const blocked = s.isBooked;
              return (
                <button
                  key={s.id}
                  disabled={pendingSlot === s.id}
                  onClick={() => toggleSlot(s.id)}
                  className={cn(
                    "rounded-lg border px-2 py-2 text-sm font-medium transition-colors disabled:opacity-50",
                    blocked
                      ? "border-dashed border-foreground/40 text-muted hover:border-accent"
                      : "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 hover:bg-emerald-500/20 dark:text-emerald-400"
                  )}
                  title={blocked ? t("unblockSlot") : t("blockSlot")}
                >
                  {s.startTime}
                </button>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
