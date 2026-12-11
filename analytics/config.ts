import "server-only";
import { gtmContainer } from "./contract";

export function analyticsConfig() {
  return {
    id: gtmContainer(process.env.NEXT_PUBLIC_GTM_ID, process.env.NODE_ENV, process.env.VERCEL_ENV ?? process.env.NEXT_PUBLIC_VERCEL_ENV),
    campaigns: process.env.NEXT_PUBLIC_GTM_CAMPAIGNS ?? "",
    advertisingTags: process.env.NEXT_PUBLIC_GTM_AD_TAGS_ENABLED === "true",
  };
}
