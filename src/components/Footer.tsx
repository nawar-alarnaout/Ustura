import Image from "next/image";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

export function Footer() {
  const t = useTranslations("Footer");
  const tNav = useTranslations("Nav");
  const year = new Date().getFullYear();

  const exploreLinks = [
    { href: "/", label: tNav("home") },
    { href: "/barbers", label: tNav("browse") },
    { href: "/favorites", label: tNav("favorites") },
  ];

  const proLinks = [
    { href: "/dashboard", label: tNav("forBarbers") },
    { href: "/signup", label: t("signup") },
    { href: "/login", label: tNav("login") },
  ];

  return (
    <footer className="border-t border-border bg-surface">
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
        <div className="lg:col-span-2">
          <div className="font-display flex items-center gap-2.5 text-lg font-semibold">
            <Image
              src="/logo.png"
              alt="Ustura"
              width={32}
              height={32}
              className="h-8 w-8 rounded-full object-cover ring-1 ring-accent/30"
            />
            Ustura
          </div>
          <p className="mt-3 max-w-xs text-sm text-muted">{t("tagline")}</p>
        </div>

        <nav aria-label={t("explore")}>
          <h3 className="font-sans text-xs font-medium tracking-[0.2em] text-accent uppercase">
            {t("explore")}
          </h3>
          <ul className="mt-4 flex flex-col gap-2.5">
            {exploreLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="text-sm text-muted transition-colors hover:text-accent"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label={t("professionals")}>
          <h3 className="font-sans text-xs font-medium tracking-[0.2em] text-accent uppercase">
            {t("professionals")}
          </h3>
          <ul className="mt-4 flex flex-col gap-2.5">
            {proLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="text-sm text-muted transition-colors hover:text-accent"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="border-t border-border">
        <p className="mx-auto max-w-6xl px-4 py-5 text-center text-xs text-muted sm:px-6 sm:text-start">
          © {year} Ustura. {t("rights")}
        </p>
      </div>
    </footer>
  );
}
