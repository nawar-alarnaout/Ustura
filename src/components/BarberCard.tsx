import Image from "next/image";
import { useTranslations } from "next-intl";
import { Heart, MapPin } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { RatingStars } from "./RatingStars";
import { FavoriteButton } from "./FavoriteButton";
import { Badge } from "./ui/Badge";
import { buttonClasses } from "./ui/Button";
import type { BarberCardData } from "@/lib/types";

export function BarberCard({ barber }: { barber: BarberCardData }) {
  const t = useTranslations();

  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-surface transition-shadow hover:shadow-xl hover:shadow-black/20">
      <Link
        href={`/barbers/${barber.shareSlug}`}
        className="relative block aspect-[4/3] w-full overflow-hidden bg-foreground/5"
      >
        {barber.profilePhoto ? (
          <Image
            src={barber.profilePhoto}
            alt={barber.fullName}
            fill
            sizes="(max-width: 768px) 100vw, 33vw"
            className="object-cover transition-transform group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-4xl font-semibold text-foreground/15">
            {barber.fullName.charAt(0)}
          </div>
        )}
        {barber.isNew && (
          <Badge variant="amber" className="absolute top-3 start-3">
            {t("Common.new")}
          </Badge>
        )}
        <FavoriteButton barberId={barber.id} className="absolute top-3 end-3" />
      </Link>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-start justify-between gap-2">
          <Link href={`/barbers/${barber.shareSlug}`} className="font-semibold hover:underline">
            {barber.fullName}
          </Link>
          <RatingStars rating={barber.avgRating} />
        </div>

        <div className="flex items-center gap-1 text-sm text-muted">
          <MapPin size={14} />
          {barber.district}, {barber.city}
        </div>

        <div className="flex flex-wrap gap-1.5">
          {barber.tags.slice(0, 3).map((tag) => (
            <Badge key={tag}>{t(`Tags.${tag}`)}</Badge>
          ))}
          {barber.isHomeBased && <Badge variant="green">{t("Common.homeBased")}</Badge>}
        </div>

        <div className="mt-auto flex items-center justify-between pt-3">
          <span className="flex items-center gap-1 text-xs text-muted">
            <Heart size={14} />
            {t("BarberCard.favorites", { count: barber.favoritesCount })}
          </span>
          <Link href={`/barbers/${barber.shareSlug}`} className={buttonClasses("primary", "sm")}>
            {t("Common.bookNow")}
          </Link>
        </div>
      </div>
    </div>
  );
}
