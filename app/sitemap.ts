import type { MetadataRoute } from "next";
import { publicPaths } from "../lib/catalog";
import { alternates, publishedLocales } from "../lib/trade/seo";
import { origin, tradePages, tradePath } from "../lib/trade/routes";

export default function sitemap(): MetadataRoute.Sitemap {
  const corporate = [...publicPaths.filter((path) => path !== "/about"),"/audit","/pricing","/company"];
  return [
    ...corporate.map((path) => ({url:origin + path})),
    ...tradePages.flatMap((page) => publishedLocales().map((locale) => ({
      url:origin + tradePath(locale,page), alternates:{languages:alternates(page)},
    }))),
  ];
}
