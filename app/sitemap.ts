import type { MetadataRoute } from "next";
import { publicPaths } from "../lib/catalog";
import { site } from "../lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return publicPaths.map((path) => ({ url: new URL(path, site.url).href }));
}
