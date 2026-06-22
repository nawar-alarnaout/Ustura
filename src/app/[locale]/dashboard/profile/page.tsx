import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { getCurrentBarber } from "@/lib/auth";
import { getBarberServices } from "@/lib/data/dashboard";
import { ProfileEditor } from "@/components/dashboard/ProfileEditor";
import { ServicesManager } from "@/components/dashboard/ServicesManager";

export default async function DashboardProfilePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);

  const barber = await getCurrentBarber();
  if (!barber) return null;

  const t = await getTranslations("Dashboard");
  const services = await getBarberServices(barber.id);

  return (
    <div className="flex flex-col gap-10">
      <section>
        <h1 className="font-display mb-4 text-2xl font-semibold tracking-tight">{t("profileTitle")}</h1>
        <ProfileEditor
          profile={{
            fullName: barber.fullName,
            bio: barber.bio,
            city: barber.city,
            district: barber.district,
            address: barber.address,
            phone: barber.phone,
            whatsapp: barber.whatsapp,
            isHomeBased: barber.isHomeBased,
            tags: barber.tags,
            isPaused: barber.isPaused,
          }}
        />
      </section>

      <section>
        <ServicesManager services={services} />
      </section>
    </div>
  );
}
