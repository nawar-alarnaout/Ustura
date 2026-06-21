import { cache } from "react";
import { prisma } from "@/lib/prisma";
import { toDateKey } from "@/lib/slots";
import type { BookingStatus } from "@prisma/client";

export interface BookingConfirmation {
  id: string;
  status: BookingStatus;
  customerName: string;
  customerPhone: string;
  customerNote: string | null;
  createdAt: Date;
  barber: { fullName: string; shareSlug: string };
  service: { name: string; price: number; durationMinutes: number };
  slot: { date: string; startTime: string };
}

export const getBookingConfirmation = cache(async function getBookingConfirmation(
  id: string
): Promise<BookingConfirmation | null> {
  const booking = await prisma.booking.findUnique({
    where: { id },
    include: {
      barber: { select: { fullName: true, shareSlug: true } },
      service: { select: { name: true, price: true, durationMinutes: true } },
      slot: { select: { date: true, startTime: true } },
    },
  });

  if (!booking) return null;

  return {
    id: booking.id,
    status: booking.status,
    customerName: booking.customerName,
    customerPhone: booking.customerPhone,
    customerNote: booking.customerNote,
    createdAt: booking.createdAt,
    barber: { fullName: booking.barber.fullName, shareSlug: booking.barber.shareSlug },
    service: {
      name: booking.service.name,
      price: Number(booking.service.price),
      durationMinutes: booking.service.durationMinutes,
    },
    slot: { date: toDateKey(booking.slot.date), startTime: booking.slot.startTime },
  };
});
