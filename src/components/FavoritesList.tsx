"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { BarberCard } from "./BarberCard";
import { buttonClasses } from "./ui/Button";
import { readLocalFavorites } from "./FavoriteButton";
import { getDbFavoriteIdsAction, getFavoriteBarbersAction } from "@/lib/actions/favorites";
import { cn } from "@/lib/cn";
import type { BarberCardData } from "@/lib/types";

export function FavoritesList() {
  const t = useTranslations("Favorites");
  const tCommon = useTranslations("Common");
  const [barbers, setBarbers] = useState<BarberCardData[] | null>(null);

  useEffect(() => {
    let active = true;

    async function load() {
      const localIds = readLocalFavorites();
      const dbIds = await getDbFavoriteIdsAction();
      const ids = Array.from(new Set([...localIds, ...dbIds]));
      const data = await getFavoriteBarbersAction(ids);
      if (active) setBarbers(data);
    }

    load();
    window.addEventListener("ustura:favorites-changed", load);
    return () => {
      active = false;
      window.removeEventListener("ustura:favorites-changed", load);
    };
  }, []);

  if (barbers === null) {
    return <p className="text-sm text-muted">{tCommon("loading")}</p>;
  }

  if (barbers.length === 0) {
    return (
      <div className="flex flex-col items-center gap-4 rounded-2xl border border-border bg-surface p-10 text-center">
        <p className="text-muted">{t("empty")}</p>
        <Link href="/barbers" className={cn(buttonClasses("primary", "md"))}>
          {t("browseCta")}
        </Link>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {barbers.map((barber) => (
        <BarberCard key={barber.id} barber={barber} />
      ))}
    </div>
  );
}
