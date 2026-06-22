import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";

/**
 * Resolves the barber profile for the currently logged-in Supabase user.
 * Returns null for guests, non-barber accounts, or barber users without a
 * profile. Cached per-request so layout + page + actions share one lookup.
 */
export const getCurrentBarber = cache(async () => {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const email = user?.email;
  if (!email) return null;

  const account = await prisma.user.findUnique({
    where: { email },
    include: { barberProfile: true },
  });

  if (!account || account.role !== "barber" || !account.barberProfile) {
    return null;
  }

  return {
    ...account.barberProfile,
    email: account.email,
    accountName: account.name,
  };
});

export type CurrentBarber = NonNullable<Awaited<ReturnType<typeof getCurrentBarber>>>;
