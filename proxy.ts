import { NextResponse, type NextRequest } from "next/server";
import { isLocale, isTradePage, tradePath, type Locale, type TradePage } from "./lib/trade/routes";

export function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname;
  if (path.startsWith("/trade-site")) return new NextResponse(null, { status:404 });
  const [first, second, ...rest] = path.split("/").filter(Boolean);
  const localized = first !== undefined && isLocale(first);
  const locale: Locale = localized ? first : "en";
  const candidate = (localized ? second : first) ?? "home";
  const exact = rest.length === 0 && (localized || second === undefined) && isTradePage(candidate);
  const headers = new Headers(request.headers);
  headers.delete("x-opervia-trade-locale");

  if (!exact) {
    if (localized) return new NextResponse(null, { status:404 });
    const legacy = NextResponse.next({ request:{ headers } });
    legacy.headers.set("X-Robots-Tag", "noindex, follow");
    return legacy;
  }

  const page = candidate as TradePage;
  const canonical = tradePath(locale, page);
  if (canonical !== path) {
    const redirect = request.nextUrl.clone();
    redirect.pathname = canonical;
    return NextResponse.redirect(redirect, 308);
  }
  if (locale === "ja" && process.env.VERCEL_ENV === "production" && process.env.TRADE_JAPANESE_APPROVED !== "true") {
    return new NextResponse(null, { status:404 });
  }
  headers.set("x-opervia-trade-locale", locale);
  const target = request.nextUrl.clone();
  target.pathname = `/trade-site/${locale}${page === "home" ? "" : `/${page}`}`;
  return NextResponse.rewrite(target, { request:{ headers } });
}

export const config = { matcher:["/((?!api(?:/|$)|analytics(?:/|$)|_next(?:/|$)|.*\\..*|opengraph-image(?:/|$)).*)"] };
