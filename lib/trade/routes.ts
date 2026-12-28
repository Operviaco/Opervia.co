export const locales = ["en", "tr", "ja"] as const;
export type Locale = typeof locales[number];
export const languages = { en: "English", tr: "Türkçe", ja: "日本語" };
export const tradePages = ["home", "services", "industries", "how-it-works", "about", "request-a-quote", "contact", "privacy"] as const;
export type TradePage = typeof tradePages[number];
export const origin = "https://opervia.co";
export const tradeEmail = "arda@opervia.co";

export const isLocale = (value: string): value is Locale => (locales as readonly string[]).includes(value);
export const isTradePage = (value: string): value is TradePage => (tradePages as readonly string[]).includes(value);
export function tradePath(locale: Locale, page: TradePage) {
  if (locale === "en") {
    if (page === "home") return "/sourcing";
    if (page === "about" || page === "contact" || page === "privacy") return `/sourcing/${page}`;
    return `/${page}`;
  }
  return `/${locale}${page === "home" ? "" : `/${page}`}`;
}

export const categories = ["industrial", "automotive", "outdoor", "watches", "electronics", "consumer", "other"] as const;
export type Category = typeof categories[number];
