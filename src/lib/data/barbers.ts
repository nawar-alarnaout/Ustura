import { cache } from "react";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { isNewBarber, rankBarbers, type BarberRankingInput } from "@/lib/ranking";
import { AVAILABILITY_DAYS_AHEAD, toDateKey, utcDateFromLocalToday } from "@/lib/slots";
import type { BarberCardData } from "@/lib/types";
import type { CalendarSlot } from "@/components/BookingCalendar";

export type BarberSort = "rating" | "bookings" | "newest";

export interface BarberFilters {
  city?: string;
  district?: string;
  tags?: string[];
  sort?: BarberSort;
  /** Free-text search across city and district (used by the homepage search bar). */
  q?: string;
}

function average(values: number[]): number {
  if (values.length === 0) return 0;
  return values.reduce((a, b) => a + b, 0) / values.length;
}

const barberCardInclude = {
  services: { select: { id: true } },
  reviews: { select: { rating: true } },
  _count: {
    select: {
      favoritedBy: true,
      bookings: { where: { status: "completed" as const } },
    },
  },
} satisfies Prisma.BarberProfileInclude;

type BarberCardProfile = Prisma.BarberProfileGetPayload<{ include: typeof barberCardInclude }>;

/** Ranks profiles and maps them to card data, sorted by ranking score (best first). */
function rankProfilesToCards(profiles: BarberCardProfile[]): (BarberCardData & {
  completedBookingsCount: number;
  createdAt: Date;
})[] {
  const rankingInputs: (BarberRankingInput & {
    id: string;
    shareSlug: string;
    fullName: string;
    city: string;
    district: string;
    isHomeBased: boolean;
    favoritesCount: number;
    reviewCount: number;
  })[] = profiles.map((p) => ({
    id: p.id,
    shareSlug: p.shareSlug,
    fullName: p.fullName,
    profilePhoto: p.profilePhoto,
    coverPhoto: p.coverPhoto,
    bio: p.bio,
    city: p.city,
    district: p.district,
    tags: p.tags,
    workingHours: p.workingHours,
    isHomeBased: p.isHomeBased,
    servicesCount: p.services.length,
    avgRating: average(p.reviews.map((r) => r.rating)),
    reviewCount: p.reviews.length,
    completedBookingsCount: p._count.bookings,
    favoritesCount: p._count.favoritedBy,
    createdAt: p.createdAt,
  }));

  const ranked = rankBarbers(rankingInputs);

  return ranked.map((b) => ({
    id: b.id,
    shareSlug: b.shareSlug,
    fullName: b.fullName,
    profilePhoto: b.profilePhoto,
    city: b.city,
    district: b.district,
    tags: b.tags,
    isHomeBased: b.isHomeBased,
    avgRating: b.avgRating,
    reviewCount: b.reviewCount,
    favoritesCount: b.favoritesCount,
    isNew: b.isNew,
    completedBookingsCount: b.completedBookingsCount,
    createdAt: b.createdAt,
  }));
}

export const getRankedBarberCards = cache(async function getRankedBarberCards(
  filters: BarberFilters = {}
): Promise<BarberCardData[]> {
  const { city, district, tags, sort = "rating", q } = filters;

  const profiles = await prisma.barberProfile.findMany({
    where: {
      isPaused: false,
      ...(city ? { city: { equals: city, mode: "insensitive" } } : {}),
      ...(district ? { district: { equals: district, mode: "insensitive" } } : {}),
      ...(tags && tags.length > 0 ? { tags: { hasSome: tags } } : {}),
      ...(q
        ? {
            OR: [
              { city: { contains: q, mode: "insensitive" } },
              { district: { contains: q, mode: "insensitive" } },
              { fullName: { contains: q, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    include: barberCardInclude,
  });

  const ranked = rankProfilesToCards(profiles);

  if (sort === "bookings") {
    ranked.sort((a, b) => b.completedBookingsCount - a.completedBookingsCount);
  } else if (sort === "newest") {
    ranked.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }
  // "rating" uses the default ranking-score order.

  return ranked;
});

/** Looks up barber cards for a set of ids (e.g. for the favorites page), ranked by score. */
export const getBarberCardsByIds = cache(async function getBarberCardsByIds(
  ids: string[]
): Promise<BarberCardData[]> {
  if (ids.length === 0) return [];

  const profiles = await prisma.barberProfile.findMany({
    where: { id: { in: ids } },
    include: barberCardInclude,
  });

  return rankProfilesToCards(profiles);
});

export interface HomeStats {
  barbers: number;
  completedBookings: number;
  avgRating: number;
}

/** Aggregate platform numbers shown in the homepage hero. */
export const getHomeStats = cache(async function getHomeStats(): Promise<HomeStats> {
  const [barbers, completedBookings, ratingAgg] = await Promise.all([
    prisma.barberProfile.count({ where: { isPaused: false } }),
    prisma.booking.count({ where: { status: "completed" } }),
    prisma.review.aggregate({ _avg: { rating: true } }),
  ]);

  return {
    barbers,
    completedBookings,
    avgRating: ratingAgg._avg.rating ?? 0,
  };
});

export interface FilterOptions {
  cities: string[];
  districts: string[];
}

export const getFilterOptions = cache(async function getFilterOptions(): Promise<FilterOptions> {
  const profiles = await prisma.barberProfile.findMany({
    where: { isPaused: false },
    select: { city: true, district: true },
  });

  const cities = Array.from(new Set(profiles.map((p) => p.city))).sort();
  const districts = Array.from(new Set(profiles.map((p) => p.district))).sort();

  return { cities, districts };
});

export interface BarberProfileDetail {
  id: string;
  shareSlug: string;
  fullName: string;
  profilePhoto: string | null;
  coverPhoto: string | null;
  bio: string | null;
  city: string;
  district: string;
  address: string | null;
  isHomeBased: boolean;
  tags: string[];
  workingHours: unknown;
  bufferTime: number;
  isPaused: boolean;
  isNew: boolean;
  favoritesCount: number;
  avgRating: number;
  reviewCount: number;
  subRatings: {
    skill: number;
    cleanliness: number;
    punctuality: number;
    price: number;
  };
  services: {
    id: string;
    name: string;
    price: number;
    durationMinutes: number;
    description: string | null;
  }[];
  reviews: {
    id: string;
    rating: number;
    comment: string | null;
    createdAt: Date;
  }[];
}

export const getBarberProfileBySlug = cache(async function getBarberProfileBySlug(
  slug: string
): Promise<BarberProfileDetail | null> {
  const profile = await prisma.barberProfile.findUnique({
    where: { shareSlug: slug },
    include: {
      services: true,
      reviews: { orderBy: { createdAt: "desc" } },
      _count: { select: { favoritedBy: true } },
    },
  });

  if (!profile) return null;

  return {
    id: profile.id,
    shareSlug: profile.shareSlug,
    fullName: profile.fullName,
    profilePhoto: profile.profilePhoto,
    coverPhoto: profile.coverPhoto,
    bio: profile.bio,
    city: profile.city,
    district: profile.district,
    address: profile.address,
    isHomeBased: profile.isHomeBased,
    tags: profile.tags,
    workingHours: profile.workingHours,
    bufferTime: profile.bufferTime,
    isPaused: profile.isPaused,
    isNew: isNewBarber(profile.createdAt),
    favoritesCount: profile._count.favoritedBy,
    avgRating: average(profile.reviews.map((r) => r.rating)),
    reviewCount: profile.reviews.length,
    subRatings: {
      skill: average(profile.reviews.map((r) => r.skillRating)),
      cleanliness: average(profile.reviews.map((r) => r.cleanlinessRating)),
      punctuality: average(profile.reviews.map((r) => r.punctualityRating)),
      price: average(profile.reviews.map((r) => r.priceRating)),
    },
    services: profile.services.map((s) => ({
      id: s.id,
      name: s.name,
      price: Number(s.price),
      durationMinutes: s.durationMinutes,
      description: s.description,
    })),
    reviews: profile.reviews.map((r) => ({
      id: r.id,
      rating: r.rating,
      comment: r.comment,
      createdAt: r.createdAt,
    })),
  };
});

/** Available (and booked) slots for the next 30 days, for the booking calendar. */
export const getAvailabilitySlots = cache(async function getAvailabilitySlots(
  barberId: string
): Promise<CalendarSlot[]> {
  const start = utcDateFromLocalToday(0);
  const end = utcDateFromLocalToday(AVAILABILITY_DAYS_AHEAD);

  const slots = await prisma.availability.findMany({
    where: {
      barberId,
      date: { gte: start, lt: end },
    },
    orderBy: [{ date: "asc" }, { startTime: "asc" }],
  });

  return slots.map((s) => ({
    id: s.id,
    date: toDateKey(s.date),
    startTime: s.startTime,
    endTime: s.endTime,
    isBooked: s.isBooked,
  }));
});
