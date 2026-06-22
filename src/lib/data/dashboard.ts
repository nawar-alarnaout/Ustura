import { cache } from "react";
import type { BookingStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { AVAILABILITY_DAYS_AHEAD, toDateKey, utcDateFromLocalToday } from "@/lib/slots";

export interface DashboardBooking {
  id: string;
  status: BookingStatus;
  customerName: string;
  customerPhone: string;
  customerNote: string | null;
  createdAt: Date;
  service: { name: string; price: number; durationMinutes: number };
  slot: { date: string; startTime: string; endTime: string };
  /** Slot start as a sortable instant. */
  startsAt: Date;
}

const bookingInclude = {
  service: { select: { name: true, price: true, durationMinutes: true } },
  slot: { select: { date: true, startTime: true, endTime: true } },
} as const;

function toDashboardBooking(b: {
  id: string;
  status: BookingStatus;
  customerName: string;
  customerPhone: string;
  customerNote: string | null;
  createdAt: Date;
  service: { name: string; price: unknown; durationMinutes: number };
  slot: { date: Date; startTime: string; endTime: string };
}): DashboardBooking {
  return {
    id: b.id,
    status: b.status,
    customerName: b.customerName,
    customerPhone: b.customerPhone,
    customerNote: b.customerNote,
    createdAt: b.createdAt,
    service: {
      name: b.service.name,
      price: Number(b.service.price),
      durationMinutes: b.service.durationMinutes,
    },
    slot: {
      date: toDateKey(b.slot.date),
      startTime: b.slot.startTime,
      endTime: b.slot.endTime,
    },
    startsAt: new Date(`${toDateKey(b.slot.date)}T${b.slot.startTime}:00`),
  };
}

export interface DashboardOverview {
  todayCount: number;
  pendingCount: number;
  upcomingCount: number;
  monthRevenue: number;
  monthCompletedCount: number;
  avgRating: number;
  reviewCount: number;
  favoritesCount: number;
  recent: DashboardBooking[];
}

export const getDashboardOverview = cache(async function getDashboardOverview(
  barberId: string
): Promise<DashboardOverview> {
  const today = utcDateFromLocalToday(0);
  const tomorrow = utcDateFromLocalToday(1);
  const monthStart = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), 1));
  const nextMonth = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth() + 1, 1));

  const activeStatuses: BookingStatus[] = ["pending", "confirmed"];

  const [
    todayCount,
    pendingCount,
    upcomingCount,
    monthCompleted,
    reviews,
    favoritesCount,
    recentRaw,
  ] = await Promise.all([
    prisma.booking.count({
      where: {
        barberId,
        status: { not: "cancelled" },
        slot: { date: { gte: today, lt: tomorrow } },
      },
    }),
    prisma.booking.count({ where: { barberId, status: "pending" } }),
    prisma.booking.count({
      where: { barberId, status: { in: activeStatuses }, slot: { date: { gte: today } } },
    }),
    prisma.booking.findMany({
      where: {
        barberId,
        status: "completed",
        slot: { date: { gte: monthStart, lt: nextMonth } },
      },
      select: { service: { select: { price: true } } },
    }),
    prisma.review.findMany({ where: { barberId }, select: { rating: true } }),
    prisma.favorite.count({ where: { barberId } }),
    prisma.booking.findMany({
      where: { barberId },
      include: bookingInclude,
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
  ]);

  const monthRevenue = monthCompleted.reduce((sum, b) => sum + Number(b.service.price), 0);
  const avgRating =
    reviews.length === 0
      ? 0
      : reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;

  return {
    todayCount,
    pendingCount,
    upcomingCount,
    monthRevenue,
    monthCompletedCount: monthCompleted.length,
    avgRating,
    reviewCount: reviews.length,
    favoritesCount,
    recent: recentRaw.map(toDashboardBooking),
  };
});

/** All bookings for a barber, newest slot first. UI splits into upcoming/past. */
export const getBarberBookings = cache(async function getBarberBookings(
  barberId: string
): Promise<DashboardBooking[]> {
  const bookings = await prisma.booking.findMany({
    where: { barberId },
    include: bookingInclude,
    orderBy: [{ slot: { date: "desc" } }, { slot: { startTime: "desc" } }],
  });
  return bookings.map(toDashboardBooking);
});

export interface DashboardCustomer {
  name: string;
  phone: string;
  bookingsCount: number;
  completedCount: number;
  totalSpent: number;
  lastVisit: Date | null;
  note: string | null;
}

export const getBarberCustomers = cache(async function getBarberCustomers(
  barberId: string
): Promise<DashboardCustomer[]> {
  const [bookings, notes] = await Promise.all([
    prisma.booking.findMany({
      where: { barberId },
      include: bookingInclude,
      orderBy: { createdAt: "desc" },
    }),
    prisma.customerNote.findMany({ where: { barberId } }),
  ]);

  const noteByPhone = new Map(notes.map((n) => [n.customerPhone, n.note]));
  const byPhone = new Map<string, DashboardCustomer>();

  for (const raw of bookings) {
    const b = toDashboardBooking(raw);
    const existing = byPhone.get(b.customerPhone);
    const isCompleted = b.status === "completed";
    if (existing) {
      existing.bookingsCount += 1;
      if (isCompleted) {
        existing.completedCount += 1;
        existing.totalSpent += b.service.price;
      }
      if (!existing.lastVisit || b.startsAt > existing.lastVisit) {
        existing.lastVisit = b.startsAt;
      }
    } else {
      byPhone.set(b.customerPhone, {
        name: b.customerName,
        phone: b.customerPhone,
        bookingsCount: 1,
        completedCount: isCompleted ? 1 : 0,
        totalSpent: isCompleted ? b.service.price : 0,
        lastVisit: b.startsAt,
        note: noteByPhone.get(b.customerPhone) ?? null,
      });
    }
  }

  return Array.from(byPhone.values()).sort(
    (a, b) => (b.lastVisit?.getTime() ?? 0) - (a.lastVisit?.getTime() ?? 0)
  );
});

export interface DashboardSlot {
  id: string;
  date: string;
  startTime: string;
  endTime: string;
  isBooked: boolean;
  hasBooking: boolean;
}

export const getBarberAvailabilitySlots = cache(async function getBarberAvailabilitySlots(
  barberId: string
): Promise<DashboardSlot[]> {
  const slots = await prisma.availability.findMany({
    where: {
      barberId,
      date: { gte: utcDateFromLocalToday(0), lt: utcDateFromLocalToday(AVAILABILITY_DAYS_AHEAD) },
    },
    orderBy: [{ date: "asc" }, { startTime: "asc" }],
    include: { booking: { select: { id: true } } },
  });

  return slots.map((s) => ({
    id: s.id,
    date: toDateKey(s.date),
    startTime: s.startTime,
    endTime: s.endTime,
    isBooked: s.isBooked,
    hasBooking: Boolean(s.booking),
  }));
});

export interface DashboardService {
  id: string;
  name: string;
  price: number;
  durationMinutes: number;
  description: string | null;
}

export const getBarberServices = cache(async function getBarberServices(
  barberId: string
): Promise<DashboardService[]> {
  const services = await prisma.service.findMany({
    where: { barberId },
    orderBy: { createdAt: "asc" },
  });
  return services.map((s) => ({
    id: s.id,
    name: s.name,
    price: Number(s.price),
    durationMinutes: s.durationMinutes,
    description: s.description,
  }));
});
