"use server";

import { randomBytes } from "crypto";
import { redirect } from "@/i18n/navigation";
import { getLocale } from "next-intl/server";
import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import { defaultWorkingHours } from "@/lib/slots";
import type { Prisma } from "@prisma/client";

export async function signOutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  const locale = await getLocale();
  redirect({ href: "/login", locale });
}

export type SignUpResult =
  | { ok: true; signedIn: boolean }
  | { ok: false; error: "exists" | "weakPassword" | "invalid" | "failed" };

/** Turns a display name into a URL-safe slug base (ascii letters/digits, dashes). */
function slugifyName(name: string): string {
  const base = name
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return base || "barber";
}

/**
 * Registers a new barber: creates a Supabase Auth account, then the matching
 * Prisma `User` (role barber) and a starter `BarberProfile` so the dashboard
 * has something to render. If the Supabase project has email confirmation off,
 * the sign-up also establishes a session (signedIn = true).
 */
export async function signUpAction(input: {
  name: string;
  email: string;
  password: string;
}): Promise<SignUpResult> {
  const name = input.name.trim();
  const email = input.email.trim().toLowerCase();
  const password = input.password;

  if (!name || !email || password.length < 6) {
    return { ok: false, error: "invalid" };
  }

  // An account with this email may already exist in our own tables.
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) return { ok: false, error: "exists" };

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { name } },
  });

  if (error) {
    const msg = error.message.toLowerCase();
    if (msg.includes("already") || msg.includes("registered")) {
      return { ok: false, error: "exists" };
    }
    if (msg.includes("password")) return { ok: false, error: "weakPassword" };
    return { ok: false, error: "failed" };
  }
  if (!data.user) return { ok: false, error: "failed" };

  // Create the Prisma account + a starter profile keyed by email (which is how
  // getCurrentBarber resolves the logged-in user).
  let shareSlug = `${slugifyName(name)}-${randomBytes(3).toString("hex")}`;
  try {
    await prisma.user.create({
      data: {
        email,
        name,
        role: "barber",
        barberProfile: {
          create: {
            fullName: name,
            city: "",
            district: "",
            workingHours: defaultWorkingHours() as unknown as Prisma.InputJsonValue,
            shareSlug,
          },
        },
      },
    });
  } catch {
    // Extremely unlikely slug collision — retry once with a fresh suffix.
    shareSlug = `${slugifyName(name)}-${randomBytes(4).toString("hex")}`;
    try {
      await prisma.user.create({
        data: {
          email,
          name,
          role: "barber",
          barberProfile: {
            create: {
              fullName: name,
              city: "",
              district: "",
              workingHours: defaultWorkingHours() as unknown as Prisma.InputJsonValue,
              shareSlug,
            },
          },
        },
      });
    } catch {
      return { ok: false, error: "failed" };
    }
  }

  return { ok: true, signedIn: Boolean(data.session) };
}
