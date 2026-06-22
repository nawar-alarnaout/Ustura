import { useTranslations } from "next-intl";
import type { BookingStatus } from "@prisma/client";
import { Badge } from "@/components/ui/Badge";

const VARIANT: Record<BookingStatus, "default" | "amber" | "green" | "gray"> = {
  pending: "amber",
  confirmed: "green",
  completed: "default",
  cancelled: "gray",
  noshow: "gray",
};

const LABEL_KEY: Record<BookingStatus, string> = {
  pending: "statusPending",
  confirmed: "statusConfirmed",
  completed: "statusCompleted",
  cancelled: "statusCancelled",
  noshow: "statusNoshow",
};

export function BookingStatusBadge({ status }: { status: BookingStatus }) {
  const t = useTranslations("Dashboard");
  return <Badge variant={VARIANT[status]}>{t(LABEL_KEY[status])}</Badge>;
}
