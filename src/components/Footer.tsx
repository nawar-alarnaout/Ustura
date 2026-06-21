import { Scissors } from "lucide-react";
import { useTranslations } from "next-intl";

export function Footer() {
  const t = useTranslations("Footer");
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-border bg-surface">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 py-8 text-sm text-muted sm:flex-row sm:px-6">
        <div className="font-display flex items-center gap-2 font-semibold text-foreground">
          <Scissors size={18} className="text-accent" />
          Ustura
        </div>
        <p>{t("tagline")}</p>
        <p>
          © {year} Ustura. {t("rights")}
        </p>
      </div>
    </footer>
  );
}
