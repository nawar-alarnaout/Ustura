"use client";

import { useTranslations } from "next-intl";
import { cn } from "@/lib/cn";

export interface ServiceCardData {
  id: string;
  name: string;
  price: number;
  durationMinutes: number;
  description: string | null;
}

export function ServiceCard({
  service,
  selected,
  onSelect,
}: {
  service: ServiceCardData;
  selected?: boolean;
  onSelect?: (service: ServiceCardData) => void;
}) {
  const t = useTranslations("Common");

  const Component = onSelect ? "button" : "div";

  return (
    <Component
      onClick={onSelect ? () => onSelect(service) : undefined}
      className={cn(
        "flex w-full flex-col gap-1 rounded-xl border p-4 text-start transition-colors",
        onSelect && "cursor-pointer hover:border-accent",
        selected
          ? "border-accent bg-accent/10"
          : "border-border"
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <span className="font-semibold">{service.name}</span>
        <span className="shrink-0 font-semibold text-accent">
          {service.price} {t("currency")}
        </span>
      </div>
      {service.description && (
        <p className="text-sm text-muted">{service.description}</p>
      )}
      <span className="text-xs text-muted">
        {service.durationMinutes} {t("minutes")}
      </span>
    </Component>
  );
}
