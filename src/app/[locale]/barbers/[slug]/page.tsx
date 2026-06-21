import Image from "next/image";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { MapPin } from "lucide-react";
import type { Locale } from "@/i18n/routing";
import { RatingStars } from "@/components/RatingStars";
import { FavoriteButton } from "@/components/FavoriteButton";
import { Badge } from "@/components/ui/Badge";
import { BookingFlow } from "@/components/BookingFlow";
import { getAvailabilitySlots, getBarberProfileBySlug } from "@/lib/data/barbers";
import { WEEKDAY_KEYS, type WorkingHours } from "@/lib/slots";

export default async function BarberProfilePage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale as Locale);

  const profile = await getBarberProfileBySlug(slug);
  if (!profile) notFound();

  const slots = await getAvailabilitySlots(profile.id);

  const t = await getTranslations("BarberProfile");
  const tCommon = await getTranslations("Common");
  const tTags = await getTranslations("Tags");
  const tDays = await getTranslations("Days");

  const workingHours = profile.workingHours as WorkingHours;
  const orderedDays = [...WEEKDAY_KEYS.slice(1), WEEKDAY_KEYS[0]];

  const subRatingItems: { key: keyof typeof profile.subRatings; label: string }[] = [
    { key: "skill", label: t("skill") },
    { key: "cleanliness", label: t("cleanliness") },
    { key: "punctuality", label: t("punctuality") },
    { key: "price", label: t("priceValue") },
  ];

  return (
    <div>
      <div className="relative h-48 w-full bg-foreground/5 sm:h-64">
        {profile.coverPhoto && (
          <Image
            src={profile.coverPhoto}
            alt=""
            fill
            sizes="100vw"
            className="object-cover"
            priority
          />
        )}
        <FavoriteButton barberId={profile.id} className="absolute top-4 end-4" />
      </div>

      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <div className="relative -mt-12 flex items-end gap-4 sm:-mt-16">
          <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-full border-4 border-background bg-foreground/5 sm:h-32 sm:w-32">
            {profile.profilePhoto ? (
              <Image src={profile.profilePhoto} alt={profile.fullName} fill sizes="128px" className="object-cover" />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-3xl font-semibold text-foreground/15">
                {profile.fullName.charAt(0)}
              </div>
            )}
          </div>
          <div className="flex flex-1 flex-wrap items-center justify-between gap-2 pb-1">
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-display text-2xl font-semibold tracking-tight">{profile.fullName}</h1>
                {profile.isNew && <Badge variant="amber">{tCommon("new")}</Badge>}
              </div>
              <div className="mt-1 flex items-center gap-1 text-sm text-muted">
                <MapPin size={14} />
                {profile.district}, {profile.city}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <RatingStars rating={profile.avgRating} />
              <span className="text-sm text-muted">
                {profile.avgRating.toFixed(1)} {tCommon("outOf5")} ·{" "}
                {tCommon("reviewsCount", { count: profile.reviewCount })}
              </span>
            </div>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {profile.tags.map((tag) => (
            <Badge key={tag}>{tTags(tag)}</Badge>
          ))}
          <Badge variant="green">{profile.isHomeBased ? tCommon("homeBased") : tCommon("shop")}</Badge>
        </div>

        {profile.isPaused && (
          <div className="mt-4 rounded-xl border border-accent/30 bg-accent/10 p-3 text-sm text-accent">
            {t("pausedNotice")}
          </div>
        )}

        <div className="mt-8 flex flex-col gap-10">
          <div className="flex flex-col gap-8">
            {profile.bio && (
              <section>
                <h2 className="font-display mb-2 text-lg font-semibold">{t("about")}</h2>
                <p className="whitespace-pre-line text-sm text-muted">{profile.bio}</p>
              </section>
            )}

            <section>
              <h2 className="font-display mb-3 text-lg font-semibold">{t("workingHours")}</h2>
              <dl className="grid grid-cols-2 gap-y-1 text-sm sm:max-w-xs">
                {orderedDays.map((day) => {
                  const hours = workingHours?.[day];
                  return (
                    <div key={day} className="contents">
                      <dt className="text-muted">{tDays(day)}</dt>
                      <dd>
                        {!hours || hours.closed
                          ? tCommon("closed")
                          : `${hours.open} – ${hours.close}`}
                      </dd>
                    </div>
                  );
                })}
              </dl>
            </section>

            {profile.address && (
              <section>
                <h2 className="font-display mb-2 text-lg font-semibold">{t("location")}</h2>
                <p className="text-sm text-muted">
                  {profile.address}, {profile.district}, {profile.city}
                </p>
              </section>
            )}

            <section>
              <h2 className="font-display mb-3 text-lg font-semibold">{t("reviews")}</h2>

              {profile.reviewCount > 0 && (
                <div className="mb-4 rounded-2xl border border-border bg-surface p-4">
                  <h3 className="mb-3 text-sm font-semibold text-muted">{tCommon("ratingsBreakdown")}</h3>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {subRatingItems.map(({ key, label }) => (
                      <div key={key} className="flex items-center justify-between gap-3 text-sm">
                        <span className="text-muted">{label}</span>
                        <RatingStars rating={profile.subRatings[key]} size={14} />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {profile.reviews.length === 0 ? (
                <p className="text-sm text-muted">{t("noReviews")}</p>
              ) : (
                <ul className="flex flex-col gap-4">
                  {profile.reviews.map((review) => (
                    <li key={review.id} className="rounded-2xl border border-border bg-surface p-4">
                      <div className="flex items-center justify-between gap-2">
                        <RatingStars rating={review.rating} size={14} />
                        <span className="text-xs text-muted">
                          {new Intl.DateTimeFormat(locale, { dateStyle: "medium" }).format(review.createdAt)}
                        </span>
                      </div>
                      {review.comment && <p className="mt-2 text-sm text-muted">{review.comment}</p>}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>

          <div className="rounded-2xl border border-border bg-surface p-4 sm:p-6">
            <h2 className="font-display mb-4 text-lg font-semibold">{t("bookAppointment")}</h2>
            <BookingFlow
              barberId={profile.id}
              services={profile.services}
              slots={slots}
              isPaused={profile.isPaused}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
