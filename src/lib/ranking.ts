// Barber ranking: score = avgRating*0.6 + normalizedCompletedBookings*0.2 + profileCompleteness*0.2
// New barbers (created within NEW_BARBER_DAYS) get an `isNew` badge and a visibility boost.

export const NEW_BARBER_DAYS = 30;
export const NEW_BARBER_BOOST = 0.15;

export interface BarberRankingInput {
  createdAt: Date;
  profilePhoto: string | null;
  coverPhoto: string | null;
  bio: string | null;
  tags: string[];
  workingHours: unknown;
  servicesCount: number;
  avgRating: number;
  completedBookingsCount: number;
}

export interface RankedBarber {
  rankingScore: number;
  isNew: boolean;
  profileCompleteness: number;
}

function hasAnyOpenDay(workingHours: unknown): boolean {
  if (!workingHours || typeof workingHours !== "object") return false;
  return Object.values(workingHours as Record<string, { closed?: boolean }>).some(
    (day) => day && day.closed === false
  );
}

export function getProfileCompleteness(barber: BarberRankingInput): number {
  const checks = [
    !!barber.profilePhoto,
    !!barber.coverPhoto,
    !!barber.bio && barber.bio.trim().length > 0,
    barber.servicesCount > 0,
    barber.tags.length > 0,
    hasAnyOpenDay(barber.workingHours),
  ];
  return checks.filter(Boolean).length / checks.length;
}

export function isNewBarber(createdAt: Date, now: Date = new Date()): boolean {
  const diffDays = (now.getTime() - createdAt.getTime()) / (1000 * 60 * 60 * 24);
  return diffDays <= NEW_BARBER_DAYS;
}

export function computeRankingScore(
  barber: BarberRankingInput,
  maxCompletedBookings: number,
  now: Date = new Date()
): number {
  const normalizedBookings =
    maxCompletedBookings > 0 ? barber.completedBookingsCount / maxCompletedBookings : 0;
  const completeness = getProfileCompleteness(barber);

  let score = barber.avgRating * 0.6 + normalizedBookings * 0.2 + completeness * 0.2;
  if (isNewBarber(barber.createdAt, now)) {
    score += NEW_BARBER_BOOST;
  }
  return score;
}

/** Ranks barbers by score, descending. */
export function rankBarbers<T extends BarberRankingInput>(
  barbers: T[],
  now: Date = new Date()
): (T & RankedBarber)[] {
  const maxCompleted = Math.max(0, ...barbers.map((b) => b.completedBookingsCount));

  return barbers
    .map((barber) => ({
      ...barber,
      rankingScore: computeRankingScore(barber, maxCompleted, now),
      isNew: isNewBarber(barber.createdAt, now),
      profileCompleteness: getProfileCompleteness(barber),
    }))
    .sort((a, b) => b.rankingScore - a.rankingScore);
}
