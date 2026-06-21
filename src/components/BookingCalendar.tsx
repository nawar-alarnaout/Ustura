"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/cn";
import { AVAILABILITY_DAYS_AHEAD, toDateKey, utcDateFromLocalToday, WEEKDAY_KEYS } from "@/lib/slots";

export interface CalendarSlot {
  id: string;
  date: string; // YYYY-MM-DD
  startTime: string;
  endTime: string;
  isBooked: boolean;
}

export function BookingCalendar({
  slots,
  selectedSlotId,
  onSelect,
}: {
  slots: CalendarSlot[];
  selectedSlotId: string | null;
  onSelect: (slot: CalendarSlot) => void;
}) {
  const t = useTranslations("Booking");
  const tDaysShort = useTranslations("DaysShort");

  const days = useMemo(
    () => Array.from({ length: AVAILABILITY_DAYS_AHEAD }, (_, i) => utcDateFromLocalToday(i)),
    []
  );

  const [selectedDateKey, setSelectedDateKey] = useState(() => toDateKey(days[0]));

  const slotsByDate = useMemo(() => {
    const map = new Map<string, CalendarSlot[]>();
    for (const slot of slots) {
      const arr = map.get(slot.date) ?? [];
      arr.push(slot);
      map.set(slot.date, arr);
    }
    for (const arr of map.values()) {
      arr.sort((a, b) => a.startTime.localeCompare(b.startTime));
    }
    return map;
  }, [slots]);

  const daySlots = slotsByDate.get(selectedDateKey) ?? [];
  const now = new Date();

  return (
    <div>
      <p className="mb-2 text-sm font-medium text-muted">{t("selectDate")}</p>
      <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-2">
        {days.map((d) => {
          const key = toDateKey(d);
          const isSelected = key === selectedDateKey;
          return (
            <button
              key={key}
              type="button"
              onClick={() => setSelectedDateKey(key)}
              className={cn(
                "flex shrink-0 flex-col items-center rounded-xl border px-3 py-2 text-sm transition-colors",
                isSelected
                  ? "border-accent bg-accent text-accent-foreground"
                  : "border-border hover:bg-accent/10"
              )}
            >
              <span className="text-xs opacity-70">{tDaysShort(WEEKDAY_KEYS[d.getUTCDay()])}</span>
              <span className="font-semibold">{d.getUTCDate()}</span>
            </button>
          );
        })}
      </div>

      <p className="mb-2 mt-4 text-sm font-medium text-muted">{t("selectTime")}</p>
      <div className="mb-3 flex flex-wrap gap-4 text-xs text-muted">
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded bg-emerald-500" /> {t("legend")}
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded bg-foreground/20" /> {t("legendBooked")}
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded border border-dashed border-foreground/30" />{" "}
          {t("legendPast")}
        </span>
      </div>

      <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-5">
        {daySlots.length === 0 && (
          <p className="col-span-full text-sm text-muted">{t("noSlotsForDay")}</p>
        )}
        {daySlots.map((slot) => {
          const slotDateTime = new Date(`${slot.date}T${slot.startTime}`);
          const isPast = slotDateTime < now;
          const disabled = slot.isBooked || isPast;
          const isSelected = slot.id === selectedSlotId;

          return (
            <button
              key={slot.id}
              type="button"
              disabled={disabled}
              onClick={() => onSelect(slot)}
              className={cn(
                "rounded-lg border px-2 py-2 text-sm font-medium transition-colors",
                disabled
                  ? "cursor-not-allowed border-dashed border-border text-muted"
                  : isSelected
                    ? "border-accent bg-accent text-accent-foreground"
                    : "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 hover:bg-emerald-500/20 dark:text-emerald-400"
              )}
            >
              {slot.startTime}
            </button>
          );
        })}
      </div>
    </div>
  );
}
