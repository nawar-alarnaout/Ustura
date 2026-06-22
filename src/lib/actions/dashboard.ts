"use server";

import type { BookingStatus, Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getCurrentBarber } from "@/lib/auth";
import {
  AVAILABILITY_DAYS_AHEAD,
  generateDaySlots,
  slotsNeededForDuration,
  utcDateFromLocalToday,
  WEEKDAY_KEYS,
  type WorkingHours,
} from "@/lib/slots";

export interface ActionResult {
  success: boolean;
  error?: string;
}

// ---------------------------------------------------------------------------
// Bookings
// ---------------------------------------------------------------------------

const ALLOWED_STATUSES: BookingStatus[] = [
  "pending",
  "confirmed",
  "completed",
  "cancelled",
  "noshow",
];

export async function updateBookingStatusAction(
  bookingId: string,
  status: BookingStatus
): Promise<ActionResult> {
  const barber = await getCurrentBarber();
  if (!barber) return { success: false, error: "unauthorized" };
  if (!ALLOWED_STATUSES.includes(status)) return { success: false, error: "invalid" };

  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
    include: { service: true, slot: true },
  });
  if (!booking || booking.barberId !== barber.id) {
    return { success: false, error: "notFound" };
  }

  // Releasing a booking frees the block of slots it had reserved.
  const releases = status === "cancelled" || status === "noshow";

  try {
    await prisma.$transaction(async (tx) => {
      await tx.booking.update({ where: { id: bookingId }, data: { status } });

      if (releases) {
        const slotsNeeded = slotsNeededForDuration(
          booking.service.durationMinutes,
          barber.bufferTime
        );
        const daySlots = await tx.availability.findMany({
          where: { barberId: barber.id, date: booking.slot.date },
          orderBy: { startTime: "asc" },
        });
        const startIndex = daySlots.findIndex((s) => s.id === booking.slotId);
        const ids: string[] = [];
        for (let i = startIndex; i >= 0 && i < daySlots.length && ids.length < slotsNeeded; i++) {
          if (!daySlots[i].isBooked) break;
          ids.push(daySlots[i].id);
        }
        if (ids.length > 0) {
          await tx.availability.updateMany({
            where: { id: { in: ids } },
            data: { isBooked: false },
          });
        }
      }
    });
    return { success: true };
  } catch {
    return { success: false, error: "unknown" };
  }
}

// ---------------------------------------------------------------------------
// Availability
// ---------------------------------------------------------------------------

export async function updateWorkingHoursAction(
  workingHours: WorkingHours
): Promise<ActionResult> {
  const barber = await getCurrentBarber();
  if (!barber) return { success: false, error: "unauthorized" };

  const today = utcDateFromLocalToday(0);

  try {
    await prisma.$transaction(async (tx) => {
      await tx.barberProfile.update({
        where: { id: barber.id },
        data: { workingHours: workingHours as unknown as Prisma.InputJsonValue },
      });

      // Regenerate future availability: drop unbooked future slots, keep booked
      // ones, then recreate slots matching the new hours.
      await tx.availability.deleteMany({
        where: { barberId: barber.id, date: { gte: today }, isBooked: false },
      });

      const booked = await tx.availability.findMany({
        where: { barberId: barber.id, date: { gte: today }, isBooked: true },
        select: { date: true, startTime: true },
      });
      const bookedKey = new Set(booked.map((b) => `${b.date.toISOString().slice(0, 10)}-${b.startTime}`));

      const fresh: Prisma.AvailabilityCreateManyInput[] = [];
      for (let offset = 0; offset < AVAILABILITY_DAYS_AHEAD; offset++) {
        const date = utcDateFromLocalToday(offset);
        const weekday = WEEKDAY_KEYS[date.getUTCDay()];
        for (const slot of generateDaySlots(workingHours[weekday])) {
          const key = `${date.toISOString().slice(0, 10)}-${slot.startTime}`;
          if (bookedKey.has(key)) continue; // already exists as a booked slot
          fresh.push({
            barberId: barber.id,
            date,
            startTime: slot.startTime,
            endTime: slot.endTime,
            isBooked: false,
          });
        }
      }
      if (fresh.length > 0) await tx.availability.createMany({ data: fresh });
    });
    return { success: true };
  } catch {
    return { success: false, error: "unknown" };
  }
}

/** Block or unblock a single open slot (manual day-off). Booked slots are immutable here. */
export async function toggleSlotBlockedAction(slotId: string): Promise<ActionResult> {
  const barber = await getCurrentBarber();
  if (!barber) return { success: false, error: "unauthorized" };

  const slot = await prisma.availability.findUnique({
    where: { id: slotId },
    include: { booking: { select: { id: true } } },
  });
  if (!slot || slot.barberId !== barber.id) return { success: false, error: "notFound" };
  if (slot.booking) return { success: false, error: "hasBooking" };

  await prisma.availability.update({
    where: { id: slotId },
    data: { isBooked: !slot.isBooked },
  });
  return { success: true };
}

// ---------------------------------------------------------------------------
// Services
// ---------------------------------------------------------------------------

export interface ServiceInput {
  id?: string;
  name: string;
  price: number;
  durationMinutes: number;
  description?: string | null;
}

export async function upsertServiceAction(input: ServiceInput): Promise<ActionResult> {
  const barber = await getCurrentBarber();
  if (!barber) return { success: false, error: "unauthorized" };

  if (!input.name.trim() || input.price < 0 || input.durationMinutes <= 0) {
    return { success: false, error: "invalid" };
  }

  const data = {
    name: input.name.trim(),
    price: input.price,
    durationMinutes: input.durationMinutes,
    description: input.description?.trim() || null,
  };

  if (input.id) {
    const existing = await prisma.service.findUnique({ where: { id: input.id } });
    if (!existing || existing.barberId !== barber.id) {
      return { success: false, error: "notFound" };
    }
    await prisma.service.update({ where: { id: input.id }, data });
  } else {
    await prisma.service.create({ data: { ...data, barberId: barber.id } });
  }
  return { success: true };
}

export async function deleteServiceAction(serviceId: string): Promise<ActionResult> {
  const barber = await getCurrentBarber();
  if (!barber) return { success: false, error: "unauthorized" };

  const service = await prisma.service.findUnique({
    where: { id: serviceId },
    include: { _count: { select: { bookings: true } } },
  });
  if (!service || service.barberId !== barber.id) return { success: false, error: "notFound" };
  if (service._count.bookings > 0) return { success: false, error: "hasBookings" };

  await prisma.service.delete({ where: { id: serviceId } });
  return { success: true };
}

// ---------------------------------------------------------------------------
// Profile
// ---------------------------------------------------------------------------

export interface ProfileInput {
  fullName: string;
  bio: string | null;
  city: string;
  district: string;
  address: string | null;
  phone: string | null;
  whatsapp: string | null;
  isHomeBased: boolean;
  tags: string[];
}

export async function updateProfileAction(input: ProfileInput): Promise<ActionResult> {
  const barber = await getCurrentBarber();
  if (!barber) return { success: false, error: "unauthorized" };

  if (!input.fullName.trim() || !input.city.trim() || !input.district.trim()) {
    return { success: false, error: "invalid" };
  }

  await prisma.barberProfile.update({
    where: { id: barber.id },
    data: {
      fullName: input.fullName.trim(),
      bio: input.bio?.trim() || null,
      city: input.city.trim(),
      district: input.district.trim(),
      address: input.address?.trim() || null,
      phone: input.phone?.trim() || null,
      whatsapp: input.whatsapp?.trim() || null,
      isHomeBased: input.isHomeBased,
      tags: input.tags,
    },
  });
  return { success: true };
}

export async function togglePauseAction(): Promise<ActionResult> {
  const barber = await getCurrentBarber();
  if (!barber) return { success: false, error: "unauthorized" };

  await prisma.barberProfile.update({
    where: { id: barber.id },
    data: { isPaused: !barber.isPaused },
  });
  return { success: true };
}

// ---------------------------------------------------------------------------
// Customer notes
// ---------------------------------------------------------------------------

export async function upsertCustomerNoteAction(
  customerPhone: string,
  note: string
): Promise<ActionResult> {
  const barber = await getCurrentBarber();
  if (!barber) return { success: false, error: "unauthorized" };
  if (!customerPhone.trim()) return { success: false, error: "invalid" };

  const trimmed = note.trim();
  if (!trimmed) {
    await prisma.customerNote.deleteMany({
      where: { barberId: barber.id, customerPhone },
    });
    return { success: true };
  }

  await prisma.customerNote.upsert({
    where: { barberId_customerPhone: { barberId: barber.id, customerPhone } },
    create: { barberId: barber.id, customerPhone, note: trimmed },
    update: { note: trimmed },
  });
  return { success: true };
}
