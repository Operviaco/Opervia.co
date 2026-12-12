import { headerEmail } from "./schema.ts";

export type ContactMode = "off" | "preview" | "live";
const canonicalOrigin = "https://opervia.co";
export const recipientAddress = "arda@opervia.co";
export const challengeAction = "project_inquiry";

export function getContactConfig(env: NodeJS.ProcessEnv = process.env) {
  const turnstileKey = env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim() ?? "";
  const from = headerEmail.safeParse(env.CONTACT_FROM_EMAIL);
  const to = headerEmail.safeParse(env.CONTACT_TO_EMAIL);
  const configured = {
    turnstileKey,
    turnstileSecret: env.TURNSTILE_SECRET_KEY?.trim() ?? "",
    resendKey: env.RESEND_API_KEY?.trim() ?? "",
    redisUrl: env.UPSTASH_REDIS_REST_URL?.trim().replace(/\/$/, "") ?? "",
    redisToken: env.UPSTASH_REDIS_REST_TOKEN?.trim() ?? "",
    secret: env.CONTACT_IDEMPOTENCY_SECRET?.trim() ?? "",
  };
  const live = env.CONTACT_LIVE_ENABLED === "true" && env.VERCEL_ENV === "production"
    && from.success && /@(?:[a-z0-9-]+\.)*opervia\.co$/i.test(from.data)
    && to.success && to.data.toLowerCase() === recipientAddress
    && configured.turnstileKey && configured.turnstileSecret && configured.resendKey
    && /^https:\/\/[a-z0-9-]+\.upstash\.io$/.test(configured.redisUrl) && configured.redisToken && configured.secret.length >= 32;
  if (live) return {
    mode: "live" as const, origins: [canonicalOrigin], hostname: new URL(canonicalOrigin).hostname,
    from: from.data, to: to.data, ...configured,
  };

  if (env.CONTACT_PREVIEW_MODE === "true" && !env.VERCEL && !env.VERCEL_ENV) {
    const origins = ["http://localhost:3000", "http://127.0.0.1:3000"];
    if (/^https:\/\/[a-z0-9-]+--3000--preview\.chatgpt\.site$/.test(env.CONTACT_PREVIEW_ORIGIN ?? "")) {
      origins.push(env.CONTACT_PREVIEW_ORIGIN!);
    }
    return { mode: "preview" as const, origins };
  }
  return { mode: "off" as const, origins: [canonicalOrigin] };
}
export type LiveConfig = Extract<ReturnType<typeof getContactConfig>, { mode: "live" }>;
