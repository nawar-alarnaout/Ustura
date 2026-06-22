"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { useRouter } from "@/i18n/navigation";
import { Button } from "@/components/ui/Button";
import { Input, Label } from "@/components/ui/Input";
import {
  deleteServiceAction,
  upsertServiceAction,
  type ServiceInput,
} from "@/lib/actions/dashboard";
import type { DashboardService } from "@/lib/data/dashboard";

const EMPTY: ServiceInput = { name: "", price: 0, durationMinutes: 30, description: "" };

export function ServicesManager({ services }: { services: DashboardService[] }) {
  const t = useTranslations("Dashboard");
  const tCommon = useTranslations("Common");
  const router = useRouter();

  const [editing, setEditing] = useState<ServiceInput | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function save() {
    if (!editing) return;
    setError(null);
    setSaving(true);
    const res = await upsertServiceAction(editing);
    setSaving(false);
    if (res.success) {
      setEditing(null);
      router.refresh();
    } else {
      setError(t("saveError"));
    }
  }

  async function remove(id: string) {
    setError(null);
    const res = await deleteServiceAction(id);
    if (res.success) router.refresh();
    else setError(res.error === "hasBookings" ? t("hasBookings") : t("saveError"));
  }

  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <h2 className="font-display text-lg font-semibold">{t("servicesTitle")}</h2>
        {!editing && (
          <Button size="sm" variant="outline" onClick={() => setEditing({ ...EMPTY })}>
            <Plus size={15} />
            {t("addService")}
          </Button>
        )}
      </div>

      {error && <p className="mb-3 text-sm text-rose-600 dark:text-rose-400">{error}</p>}

      {editing && (
        <div className="mb-4 rounded-2xl border border-accent/40 bg-surface p-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Label htmlFor="svc-name">{t("serviceName")}</Label>
              <Input
                id="svc-name"
                value={editing.name}
                onChange={(e) => setEditing({ ...editing, name: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="svc-price">{t("servicePrice")}</Label>
              <Input
                id="svc-price"
                type="number"
                min={0}
                value={editing.price}
                onChange={(e) => setEditing({ ...editing, price: Number(e.target.value) })}
              />
            </div>
            <div>
              <Label htmlFor="svc-dur">{t("serviceDuration")}</Label>
              <Input
                id="svc-dur"
                type="number"
                min={5}
                step={5}
                value={editing.durationMinutes}
                onChange={(e) => setEditing({ ...editing, durationMinutes: Number(e.target.value) })}
              />
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="svc-desc">{t("serviceDesc")}</Label>
              <Input
                id="svc-desc"
                value={editing.description ?? ""}
                onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                maxLength={100}
              />
            </div>
          </div>
          <div className="mt-3 flex gap-2">
            <Button size="sm" onClick={save} disabled={saving}>
              {saving ? t("saving") : t("save")}
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setEditing(null)}>
              {t("cancel")}
            </Button>
          </div>
        </div>
      )}

      {services.length === 0 ? (
        <p className="rounded-2xl border border-border bg-surface p-6 text-center text-sm text-muted">
          {t("noServices")}
        </p>
      ) : (
        <ul className="flex flex-col gap-2">
          {services.map((s) => (
            <li
              key={s.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-surface p-4"
            >
              <div className="min-w-0">
                <p className="font-medium">{s.name}</p>
                <p className="text-sm text-muted">
                  {s.price} {tCommon("currency")} · {s.durationMinutes} {tCommon("minutes")}
                  {s.description ? ` · ${s.description}` : ""}
                </p>
              </div>
              <div className="flex gap-1">
                <button
                  onClick={() =>
                    setEditing({
                      id: s.id,
                      name: s.name,
                      price: s.price,
                      durationMinutes: s.durationMinutes,
                      description: s.description ?? "",
                    })
                  }
                  aria-label={t("editService")}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full text-muted transition-colors hover:bg-accent/10 hover:text-accent"
                >
                  <Pencil size={15} />
                </button>
                <button
                  onClick={() => remove(s.id)}
                  aria-label={t("deleteService")}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full text-muted transition-colors hover:bg-rose-500/10 hover:text-rose-500"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
