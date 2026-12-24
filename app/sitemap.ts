import type { MetadataRoute } from "next";
import { alternates, publishedLocales } from "../lib/trade/seo";
import { origin, tradePages, tradePath } from "../lib/trade/routes";

export default function sitemap(): MetadataRoute.Sitemap {
  return tradePages.flatMap((page) => publishedLocales().map((locale) => ({
    url: origin + tradePath(locale,page),
    alternates: { languages:alternates(page) },
  })));
}
