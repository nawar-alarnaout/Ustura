"use server";

import { prisma } from "@/lib/prisma";
import { slotsNeededForDuration } from "@/lib/slots";

export interface CreateBookingInput {
  barberId: string;
  serviceId: string;
  slotId: string;
  customerName: string;
  customerPhone: string;
  customerNote?: string;
}

export interface CreateBookingResult {
  success: boolean;
  bookingId?: string;
  error?: "missingFields" | "missingSlot" | "unknown";
}

export async function createBookingAction(
  input: CreateBookingInput
): Promise<CreateBookingResult> {
  const { barberId, serviceId, slotId, customerName, customerPhone, customerNote } = input;

  if (!customerName.trim() || !customerPhone.trim()) {
    return { success: false, error: "missingFields" };
  }

  const [service, barber, slot] = await Promise.all([
    prisma.service.findUnique({ where: { id: serviceId } }),
    prisma.barberProfile.findUnique({ where: { id: barberId } }),
    prisma.availability.findUnique({ where: { id: slotId } }),
  ]);

  if (!service || !barber || !slot || slot.barberId !== barberId || slot.isBooked) {
    return { success: false, error: "missingSlot" };
  }

  const slotDateTime = new Date(
    `${slot.date.toISOString().slice(0, 10)}T${slot.startTime}`
  );
  if (slotDateTime < new Date()) {
    return { success: false, error: "missingSlot" };
  }

  const slotsNeeded = slotsNeededForDuration(service.durationMinutes, barber.bufferTime);

  const daySlots = await prisma.availability.findMany({
    where: { barberId, date: slot.date },
    orderBy: { startTime: "asc" },
  });

  const startIndex = daySlots.findIndex((s) => s.id === slotId);
  if (startIndex === -1) {
    return { success: false, error: "missingSlot" };
  }

  const block: typeof daySlots = [];
  let expectedStart = slot.startTime;
  for (let i = startIndex; i < daySlots.length && block.length < slotsNeeded; i++) {
    const candidate = daySlots[i];
    if (candidate.isBooked || candidate.startTime !== expectedStart) break;
    block.push(candidate);
    expectedStart = candidate.endTime;
  }

  if (block.length < slotsNeeded) {
    return { success: false, error: "missingSlot" };
  }

  try {
    const booking = await prisma.$transaction(async (tx) => {
      await tx.availability.updateMany({
        where: { id: { in: block.map((s) => s.id) } },
        data: { isBooked: true },
      });

      return tx.booking.create({
        data: {
          barberId,
          serviceId,
          slotId,
          customerName: customerName.trim(),
          customerPhone: customerPhone.trim(),
          customerNote: customerNote?.trim() || null,
          status: "pending",
        },
      });
    });

    return { success: true, bookingId: booking.id };
  } catch {
    return { success: false, error: "unknown" };
  }
}
