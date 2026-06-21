// Availability slot helpers shared by seeding, the booking calendar and booking creation.

export const SLOT_STEP_MINUTES = 30;
export const AVAILABILITY_DAYS_AHEAD = 30;

export type WeekdayKey = "sun" | "mon" | "tue" | "wed" | "thu" | "fri" | "sat";

export const WEEKDAY_KEYS: WeekdayKey[] = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];

export interface WorkingHoursDay {
  open: string; // "HH:mm"
  close: string; // "HH:mm"
  closed: boolean;
}

export type WorkingHours = Record<WeekdayKey, WorkingHoursDay>;

export function timeToMinutes(time: string): number {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
}

export function minutesToTime(totalMinutes: number): string {
  const h = Math.floor(totalMinutes / 60)
    .toString()
    .padStart(2, "0");
  const m = (totalMinutes % 60).toString().padStart(2, "0");
  return `${h}:${m}`;
}

export function getWeekdayKey(date: Date): WeekdayKey {
  return WEEKDAY_KEYS[date.getDay()];
}

/** Generates fixed-size slot start/end pairs covering a working-hours window. */
export function generateDaySlots(day: WorkingHoursDay | undefined): { startTime: string; endTime: string }[] {
  if (!day || day.closed) return [];

  const start = timeToMinutes(day.open);
  const end = timeToMinutes(day.close);
  const slots: { startTime: string; endTime: string }[] = [];

  for (let t = start; t + SLOT_STEP_MINUTES <= end; t += SLOT_STEP_MINUTES) {
    slots.push({ startTime: minutesToTime(t), endTime: minutesToTime(t + SLOT_STEP_MINUTES) });
  }

  return slots;
}

/** How many fixed-size slots a service (plus buffer) needs to be blocked off. */
export function slotsNeededForDuration(durationMinutes: number, bufferMinutes: number): number {
  return Math.ceil((durationMinutes + bufferMinutes) / SLOT_STEP_MINUTES);
}

/** Returns the default working hours used when seeding new barber profiles. */
export function defaultWorkingHours(): WorkingHours {
  return {
    sun: { open: "10:00", close: "18:00", closed: true },
    mon: { open: "09:00", close: "19:00", closed: false },
    tue: { open: "09:00", close: "19:00", closed: false },
    wed: { open: "09:00", close: "19:00", closed: false },
    thu: { open: "09:00", close: "19:00", closed: false },
    fri: { open: "09:00", close: "19:00", closed: false },
    sat: { open: "10:00", close: "17:00", closed: false },
  };
}

/** Returns YYYY-MM-DD for a UTC-midnight date (matches Prisma `@db.Date` values). */
export function toDateKey(date: Date): string {
  const y = date.getUTCFullYear();
  const m = (date.getUTCMonth() + 1).toString().padStart(2, "0");
  const d = date.getUTCDate().toString().padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** Builds a UTC-midnight Date for "today + offsetDays" based on the local calendar date. */
export function utcDateFromLocalToday(offsetDays = 0): Date {
  const now = new Date();
  return new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate() + offsetDays));
}
