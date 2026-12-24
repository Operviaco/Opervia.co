import type { Metadata } from "next";
import { copy } from "./content";
import { locales, origin, tradeEmail, tradePath, type Locale, type TradePage } from "./routes";

export function publishedLocales(env: NodeJS.ProcessEnv = process.env): readonly Locale[] {
  return env.VERCEL_ENV === "production" && env.TRADE_JAPANESE_APPROVED !== "true" ? ["en", "tr"] : locales;
}

export function alternates(page: TradePage, active = publishedLocales()) {
  return {
    "x-default": origin + tradePath("en", page),
    ...Object.fromEntries(active.map((lang) => [lang, origin + tradePath(lang, page)])),
  };
}

const ogLocales: Record<Locale, string> = { en:"en_US", tr:"tr_TR", ja:"ja_JP" };
const brandTitles: Record<Locale, string> = { en:"Japanese Product Sourcing & Trade", tr:"Japonya’dan Ürün Tedariki ve Dış Ticaret", ja:"日本からの製品調達・貿易支援" };

export function tradeMetadata(locale: Locale, page: TradePage): Metadata {
  const t = copy[locale];
  const title = page === "home" ? `Opervia | ${brandTitles[locale]}` : `${t.nav[page]} | Opervia`;
  const description = t.desc[page];
  const url = origin + tradePath(locale, page);
  return {
    title, description,
    alternates: { canonical:url, languages:alternates(page) },
    openGraph: { title, description, url, siteName:"Opervia", type:"website", locale:ogLocales[locale],
      alternateLocale:publishedLocales().filter((lang) => lang !== locale).map((lang) => ogLocales[lang]),
      images:[{ url:`/trade/social-${locale}.webp`, width:1200, height:630, alt:t.tagline }] },
    twitter: { card:"summary_large_image", title, description, images:[`/trade/social-${locale}.webp`] },
  };
}

export const tradeOrganization = {
  "@context":"https://schema.org", "@type":"Organization", "@id":`${origin}/#organization`,
  name:"Opervia", url:origin, logo:`${origin}/icon.svg`, email:tradeEmail,
  location:{"@type":"Country", name:"Japan"},
  areaServed:{"@type":"Country", name:"Türkiye"},
  knowsLanguage:["en","tr","ja"],
};

export function tradeStructuredData(locale: Locale, page: TradePage) {
  const t = copy[locale];
  const url = origin + tradePath(locale, page);
  if (page === "home") return { ...tradeOrganization, description:t.desc.home, slogan:t.tagline };
  const breadcrumb = {
    "@type":"BreadcrumbList", itemListElement:[
      {"@type":"ListItem",position:1,name:t.nav.home,item:origin + tradePath(locale,"home")},
      {"@type":"ListItem",position:2,name:t.nav[page],item:url},
    ],
  };
  const main = page === "services" ? {
    "@type":"ItemList", itemListElement:t.services.map(([name, description], index) => ({
      "@type":"ListItem",position:index+1,item:{"@type":"Service",name,description,provider:{"@id":tradeOrganization["@id"]}},
    })),
  } : { "@type":page === "contact" ? "ContactPage" : page === "about" ? "AboutPage" : "WebPage", name:t.nav[page], description:t.desc[page], url, inLanguage:locale, about:{"@id":tradeOrganization["@id"]} };
  return { "@context":"https://schema.org", "@graph":[breadcrumb, main] };
}
