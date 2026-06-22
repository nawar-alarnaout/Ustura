"use client";

import { useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { Button } from "@/components/ui/Button";
import { Textarea } from "@/components/ui/Input";
import { upsertCustomerNoteAction } from "@/lib/actions/dashboard";
import type { DashboardCustomer } from "@/lib/data/dashboard";

export function CustomersManager({ customers }: { customers: DashboardCustomer[] }) {
  const t = useTranslations("Dashboard");
  const tCommon = useTranslations("Common");
  const locale = useLocale();
  const router = useRouter();

  const dateFmt = useMemo(
    () => new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", year: "numeric" }),
    [locale]
  );

  return (
    <div>
      <h1 className="font-display mb-4 text-2xl font-semibold tracking-tight">{t("customers")}</h1>

      {customers.length === 0 ? (
        <p className="rounded-2xl border border-border bg-surface p-6 text-center text-sm text-muted">
          {t("noCustomers")}
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {customers.map((c) => (
            <CustomerCard
              key={c.phone}
              customer={c}
              dateLabel={c.lastVisit ? dateFmt.format(new Date(c.lastVisit)) : t("never")}
              onSaved={() => router.refresh()}
              t={t}
              tCommon={tCommon}
            />
          ))}
        </ul>
      )}
    </div>
  );
}

function CustomerCard({
  customer,
  dateLabel,
  onSaved,
  t,
  tCommon,
}: {
  customer: DashboardCustomer;
  dateLabel: string;
  onSaved: () => void;
  t: ReturnType<typeof useTranslations>;
  tCommon: ReturnType<typeof useTranslations>;
}) {
  const [note, setNote] = useState(customer.note ?? "");
  const [saving, setSaving] = useState(false);
  const dirty = note !== (customer.note ?? "");

  async function save() {
    setSaving(true);
    const res = await upsertCustomerNoteAction(customer.phone, note);
    setSaving(false);
    if (res.success) onSaved();
  }

  return (
    <li className="rounded-2xl border border-border bg-surface p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-medium">{customer.name}</p>
          <p className="text-sm text-muted">{customer.phone}</p>
        </div>
        <div className="text-end text-sm text-muted">
          <p>{t("visits", { count: customer.bookingsCount })}</p>
          <p>
            {customer.totalSpent} {tCommon("currency")} · {t("lastVisit")}: {dateLabel}
          </p>
        </div>
      </div>

      <div className="mt-3">
        <Textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder={t("notePlaceholder")}
          rows={2}
        />
        <div className="mt-2 flex justify-end">
          <Button size="sm" variant="outline" disabled={!dirty || saving} onClick={save}>
            {saving ? t("saving") : t("saveNote")}
          </Button>
        </div>
      </div>
    </li>
  );
}
