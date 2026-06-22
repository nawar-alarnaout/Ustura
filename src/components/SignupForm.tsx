"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter, Link } from "@/i18n/navigation";
import { createClient } from "@/lib/supabase/client";
import { signUpAction } from "@/lib/actions/auth";
import { Input, Label } from "./ui/Input";
import { Button } from "./ui/Button";

export function SignupForm() {
  const t = useTranslations("Signup");
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmEmail, setConfirmEmail] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!name.trim() || !email.trim() || !password) {
      setError(t("missingFields"));
      return;
    }
    if (password.length < 6) {
      setError(t("weakPassword"));
      return;
    }

    setSubmitting(true);
    const result = await signUpAction({ name, email, password });

    if (!result.ok) {
      setSubmitting(false);
      setError(
        result.error === "exists"
          ? t("emailTaken")
          : result.error === "weakPassword"
            ? t("weakPassword")
            : t("failed")
      );
      return;
    }

    if (result.signedIn) {
      // Session cookies were set by the sign-up; head to the dashboard.
      router.push("/dashboard");
      router.refresh();
      return;
    }

    // Email confirmation is enabled on this Supabase project. Try an immediate
    // sign-in in case it isn't required; otherwise prompt to confirm via email.
    const supabase = createClient();
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    });
    setSubmitting(false);

    if (signInError) {
      setConfirmEmail(true);
      return;
    }

    router.push("/dashboard");
    router.refresh();
  }

  if (confirmEmail) {
    return (
      <div className="mt-6 rounded-xl border border-border bg-background/40 p-4">
        <p className="text-sm text-foreground">{t("confirmEmail", { email: email.trim() })}</p>
        <Link
          href="/login"
          className="mt-3 inline-block text-sm font-medium text-accent hover:underline"
        >
          {t("backToLogin")}
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="mt-6 flex flex-col gap-4">
      <div>
        <Label htmlFor="name">{t("name")}</Label>
        <Input
          id="name"
          type="text"
          autoComplete="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder={t("namePlaceholder")}
          required
        />
      </div>
      <div>
        <Label htmlFor="email">{t("email")}</Label>
        <Input
          id="email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder={t("emailPlaceholder")}
          required
        />
      </div>
      <div>
        <Label htmlFor="password">{t("password")}</Label>
        <Input
          id="password"
          type="password"
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
          required
        />
        <p className="mt-1 text-xs text-muted">{t("passwordHint")}</p>
      </div>

      {error && <p className="text-sm text-rose-600 dark:text-rose-400">{error}</p>}

      <Button type="submit" size="lg" disabled={submitting} className="mt-2">
        {submitting ? t("submitting") : t("submit")}
      </Button>

      <p className="text-center text-sm text-muted">
        {t("haveAccount")}{" "}
        <Link href="/login" className="font-medium text-accent hover:underline">
          {t("signInLink")}
        </Link>
      </p>
    </form>
  );
}
