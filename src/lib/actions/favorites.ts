"use server";

import { prisma } from "@/lib/prisma";
import { createClient } from "@/lib/supabase/server";
import { getBarberCardsByIds } from "@/lib/data/barbers";
import type { BarberCardData } from "@/lib/types";

/**
 * Syncs a favorite toggle to the database for logged-in users.
 * No-ops for guests (handled client-side via localStorage) and until
 * Supabase Auth users are synced into the `User` table.
 */
export async function toggleFavoriteAction(barberId: string, favorited: boolean) {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  const authUser = data.user;
  if (!authUser?.email) return;

  const user = await prisma.user.findUnique({ where: { email: authUser.email } });
  if (!user) return;

  if (favorited) {
    await prisma.favorite.upsert({
      where: { userId_barberId: { userId: user.id, barberId } },
      create: { userId: user.id, barberId },
      update: {},
    });
  } else {
    await prisma.favorite.deleteMany({ where: { userId: user.id, barberId } });
  }
}

/**
 * Loads barber card data for a set of favorited ids. Used by the /favorites page,
 * which sources its id list from localStorage (guests) or the Favorite table (logged-in).
 */
export async function getFavoriteBarbersAction(ids: string[]): Promise<BarberCardData[]> {
  return getBarberCardsByIds(ids);
}

/** Returns the favorited barber ids for the current logged-in user, or an empty array for guests. */
export async function getDbFavoriteIdsAction(): Promise<string[]> {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  const authUser = data.user;
  if (!authUser?.email) return [];

  const user = await prisma.user.findUnique({
    where: { email: authUser.email },
    include: { favorites: { select: { barberId: true } } },
  });
  if (!user) return [];

  return user.favorites.map((f) => f.barberId);
}
