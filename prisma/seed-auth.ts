/**
 * Creates confirmed Supabase Auth accounts for every seeded barber so they can
 * log into the dashboard. Run AFTER `prisma db seed` (which creates the matching
 * Prisma `User` rows by email).
 *
 *   npx tsx prisma/seed-auth.ts
 *
 * Requires SUPABASE_SERVICE_ROLE_KEY in .env (Supabase -> Project Settings ->
 * API -> service_role). All barbers get the same dev password below.
 */
import "dotenv/config";
import { createClient } from "@supabase/supabase-js";
import { PrismaClient } from "@prisma/client";

const DEV_PASSWORD = "ustura-dev-2026";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !serviceRoleKey) {
  console.error(
    "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env — cannot create auth accounts."
  );
  process.exit(1);
}

const admin = createClient(url, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const prisma = new PrismaClient();

async function main() {
  const barbers = await prisma.user.findMany({
    where: { role: "barber" },
    select: { email: true, name: true },
  });

  console.log(`Creating Supabase auth accounts for ${barbers.length} barbers...`);

  for (const barber of barbers) {
    const { error } = await admin.auth.admin.createUser({
      email: barber.email,
      password: DEV_PASSWORD,
      email_confirm: true,
      user_metadata: { name: barber.name },
    });

    if (error) {
      // Already registered -> reset the password so login still works.
      const { data: list } = await admin.auth.admin.listUsers();
      const existing = list.users.find((u) => u.email === barber.email);
      if (existing) {
        await admin.auth.admin.updateUserById(existing.id, {
          password: DEV_PASSWORD,
          email_confirm: true,
        });
        console.log(`  ~ ${barber.email} (updated password)`);
      } else {
        console.error(`  ! ${barber.email}: ${error.message}`);
      }
      continue;
    }

    console.log(`  + ${barber.email}`);
  }

  console.log(`\nDone. Log in with any barber email and password: ${DEV_PASSWORD}`);
  console.log("e.g. mehmet.demir@ustura.test");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
