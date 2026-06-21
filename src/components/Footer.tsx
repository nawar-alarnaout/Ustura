import Image from "next/image";
import { useTranslations } from "next-intl";

export function Footer() {
  const t = useTranslations("Footer");
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-border bg-surface">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 py-8 text-sm text-muted sm:flex-row sm:px-6">
        <div className="font-display flex items-center gap-2 font-semibold text-foreground">
          <Image
            src="/logo.png"
            alt="Ustura"
            width={28}
            height={28}
            className="h-7 w-7 rounded-full object-cover ring-1 ring-accent/30"
          />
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
