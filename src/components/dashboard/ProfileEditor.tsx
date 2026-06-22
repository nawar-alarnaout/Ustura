"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { cn } from "@/lib/cn";
import { SPECIALTY_TAGS } from "@/lib/tags";
import { Button } from "@/components/ui/Button";
import { Input, Label, Textarea } from "@/components/ui/Input";
import { togglePauseAction, updateProfileAction } from "@/lib/actions/dashboard";

export interface ProfileEditorData {
  fullName: string;
  bio: string | null;
  city: string;
  district: string;
  address: string | null;
  phone: string | null;
  whatsapp: string | null;
  isHomeBased: boolean;
  tags: string[];
  isPaused: boolean;
}

export function ProfileEditor({ profile }: { profile: ProfileEditorData }) {
  const t = useTranslations("Dashboard");
  const tTags = useTranslations("Tags");
  const router = useRouter();

  const [form, setForm] = useState({
    fullName: profile.fullName,
    bio: profile.bio ?? "",
    city: profile.city,
    district: profile.district,
    address: profile.address ?? "",
    phone: profile.phone ?? "",
    whatsapp: profile.whatsapp ?? "",
    isHomeBased: profile.isHomeBased,
    tags: profile.tags,
  });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [pausing, setPausing] = useState(false);
  const [paused, setPaused] = useState(profile.isPaused);

  function set<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((f) => ({ ...f, [key]: value }));
    setSaved(false);
  }

  function toggleTag(tag: string) {
    set("tags", form.tags.includes(tag) ? form.tags.filter((x) => x !== tag) : [...form.tags, tag]);
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const res = await updateProfileAction({
      fullName: form.fullName,
      bio: form.bio || null,
      city: form.city,
      district: form.district,
      address: form.address || null,
      phone: form.phone || null,
      whatsapp: form.whatsapp || null,
      isHomeBased: form.isHomeBased,
      tags: form.tags,
    });
    setSaving(false);
    if (res.success) {
      setSaved(true);
      router.refresh();
    }
  }

  async function togglePause() {
    setPausing(true);
    const res = await togglePauseAction();
    setPausing(false);
    if (res.success) {
      setPaused((p) => !p);
      router.refresh();
    }
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-surface p-4">
        <div>
          <p className="font-medium">{paused ? t("paused") : t("active")}</p>
          <p className="text-sm text-muted">{t("pauseDesc")}</p>
        </div>
        <Button variant={paused ? "primary" : "outline"} disabled={pausing} onClick={togglePause}>
          {paused ? t("pauseOff") : t("pauseOn")}
        </Button>
      </div>

      <form onSubmit={save} className="flex flex-col gap-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Label htmlFor="fullName">{t("fullName")}</Label>
            <Input id="fullName" value={form.fullName} onChange={(e) => set("fullName", e.target.value)} required />
          </div>
          <div>
            <Label htmlFor="city">{t("city")}</Label>
            <Input id="city" value={form.city} onChange={(e) => set("city", e.target.value)} required />
          </div>
          <div>
            <Label htmlFor="district">{t("district")}</Label>
            <Input id="district" value={form.district} onChange={(e) => set("district", e.target.value)} required />
          </div>
          <div className="sm:col-span-2">
            <Label htmlFor="address">{t("address")}</Label>
            <Input id="address" value={form.address} onChange={(e) => set("address", e.target.value)} />
          </div>
          <div>
            <Label htmlFor="phone">{t("phone")}</Label>
            <Input id="phone" value={form.phone} onChange={(e) => set("phone", e.target.value)} />
          </div>
          <div>
            <Label htmlFor="whatsapp">{t("whatsapp")}</Label>
            <Input id="whatsapp" value={form.whatsapp} onChange={(e) => set("whatsapp", e.target.value)} />
          </div>
          <div className="sm:col-span-2">
            <Label htmlFor="bio">{t("bio")}</Label>
            <Textarea id="bio" value={form.bio} onChange={(e) => set("bio", e.target.value)} rows={3} maxLength={300} />
          </div>
        </div>

        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={form.isHomeBased}
            onChange={(e) => set("isHomeBased", e.target.checked)}
            className="accent-[var(--accent)]"
          />
          {t("homeBased")}
        </label>

        <div>
          <Label>{t("specialties")}</Label>
          <div className="flex flex-wrap gap-2">
            {SPECIALTY_TAGS.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => toggleTag(tag)}
                className={cn(
                  "rounded-full border px-3 py-1.5 text-sm transition-colors",
                  form.tags.includes(tag)
                    ? "border-accent bg-accent text-accent-foreground"
                    : "border-border hover:bg-accent/10"
                )}
              >
                {tTags(tag)}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Button type="submit" disabled={saving}>
            {saving ? t("saving") : t("save")}
          </Button>
          {saved && <span className="text-sm text-emerald-600 dark:text-emerald-400">{t("saved")}</span>}
        </div>
      </form>
    </div>
  );
}
