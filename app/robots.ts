import type { MetadataRoute } from "next";
import { origin } from "../lib/trade/routes";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/trade-site/"] },
    sitemap: `${origin}/sitemap.xml`,
  };
}
