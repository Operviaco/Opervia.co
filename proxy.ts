import { NextResponse, type NextRequest } from "next/server";
import { isLocale, isTradePage, tradePath, type Locale } from "./lib/trade/routes";

const tradeBacklinks = new Set(["services","industries","how-it-works","request-a-quote"]);

export function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname;
  if (path === "/trade-site" || path.startsWith("/trade-site/")) return new NextResponse(null,{status:404});
  const [first,second,...rest] = path.split("/").filter(Boolean);
  const localized = first !== undefined && isLocale(first);
  const sourcing = first === "sourcing";
  const direct = first !== undefined && tradeBacklinks.has(first) && second === undefined;
  const headers = new Headers(request.headers);
  headers.delete("x-opervia-trade-locale");
  if (!localized && !sourcing && !direct) return NextResponse.next({request:{headers}});

  const locale: Locale = localized ? first : "en";
  const page = ((localized || sourcing) ? second : first) ?? "home";
  if (rest.length || !isTradePage(page)) return new NextResponse(null,{status:404});
  if (locale === "ja" && process.env.VERCEL_ENV === "production" && process.env.TRADE_JAPANESE_APPROVED !== "true") {
    return new NextResponse(null,{status:404});
  }
  const canonical = tradePath(locale,page);
  const target = request.nextUrl.clone();
  if (path !== canonical) {
    target.pathname = canonical;
    return NextResponse.redirect(target,308);
  }
  headers.set("x-opervia-trade-locale",locale);
  target.pathname = `/trade-site/${locale}${page === "home" ? "" : `/${page}`}`;
  return NextResponse.rewrite(target,{request:{headers}});
}

export const config = { matcher:["/((?!api(?:/|$)|analytics(?:/|$)|_next(?:/|$)|.*\\..*|opengraph-image(?:/|$)).*)"] };
