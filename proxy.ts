import { NextResponse, type NextRequest } from "next/server";

import { DEFAULT_LOCALE, LOCALES } from "@/content/site";

/**
 * A raiz não tem página própria: manda para o idioma do navegador quando ele é
 * um dos nossos, senão para o padrão (pt). Redirect temporário de propósito —
 * um 308 ficaria gravado no cache do navegador e travaria a escolha para sempre.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname !== "/") return NextResponse.next();

  const header = request.headers.get("accept-language") ?? "";
  const preferred = header.split(",")[0]?.trim().slice(0, 2).toLowerCase();
  const locale = (LOCALES as readonly string[]).includes(preferred)
    ? preferred
    : DEFAULT_LOCALE;

  const url = request.nextUrl.clone();
  url.pathname = `/${locale}`;
  return NextResponse.redirect(url, 307);
}

export const config = {
  matcher: "/",
};
