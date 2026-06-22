import createMiddleware from "next-intl/middleware";
import { NextResponse, type NextRequest } from "next/server";
import { routing } from "./i18n/routing";
import { updateSession } from "./lib/supabase/middleware";

const intlMiddleware = createMiddleware(routing);

const LOCALE_PREFIX = /^\/(en|tr|ar)(?=\/|$)/;

/** True when the path (locale prefix stripped) is under /dashboard. */
function isDashboardPath(pathname: string): boolean {
  const stripped = pathname.replace(LOCALE_PREFIX, "");
  return stripped === "/dashboard" || stripped.startsWith("/dashboard/");
}

export default async function proxy(request: NextRequest) {
  // Run intl routing first, then refresh the Supabase session onto its response.
  const response = intlMiddleware(request);
  const { response: withSession, user } = await updateSession(request, response);

  // Gate the barber dashboard: unauthenticated users go to login (HTTP redirect).
  const { pathname } = request.nextUrl;
  if (isDashboardPath(pathname) && !user) {
    const localeMatch = pathname.match(LOCALE_PREFIX);
    const prefix = localeMatch ? localeMatch[0] : "";
    const url = request.nextUrl.clone();
    url.pathname = `${prefix}/login`;
    url.search = "";
    return NextResponse.redirect(url);
  }

  return withSession;
}

export const config = {
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"],
};
