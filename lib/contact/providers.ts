import { createHmac } from "node:crypto";
import { isIP } from "node:net";
import { challengeAction, type LiveConfig } from "./config.ts";
import type { ContactEmail } from "./email.ts";
import type { Inquiry } from "./schema.ts";

export const windowSeconds = 600;
const timeout = () => AbortSignal.timeout(6500);
export const digest = (secret: string, message: string) => createHmac("sha256", secret).update(message).digest("hex");

export function deliveryKey(inquiry: Inquiry, secret: string, kind: "notice" | "ack") {
  // The two operations have independent Resend idempotency keys.
  return `opervia-contact-v1-${kind}-${digest(secret, JSON.stringify(inquiry))}`;
}

const rateScript = `
local ip = tonumber(redis.call('GET', KEYS[1]) or '0')
local global = tonumber(redis.call('GET', KEYS[2]) or '0')
if ip >= tonumber(ARGV[1]) or global >= tonumber(ARGV[2]) then return 0 end
if redis.call('INCR', KEYS[1]) == 1 then redis.call('EXPIRE', KEYS[1], ARGV[3]) end
if redis.call('INCR', KEYS[2]) == 1 then redis.call('EXPIRE', KEYS[2], ARGV[3]) end
return 1
`;

export async function limitContact(request: Request, config: LiveConfig, fetcher = fetch, now = Date.now()) {
  // Vercel owns this header. Never trust client-supplied x-forwarded-for as a fallback.
  const ip = request.headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim() ?? "";
  if (!isIP(ip)) throw new Error("trusted-ip-unavailable");
  const epoch = Math.floor(now / 1000);
  const window = Math.floor(epoch / windowSeconds);
  const key = `{opervia-contact-v1}:${window}`;
  const response = await fetcher(config.redisUrl, {
    method: "POST",
    headers: { Authorization: `Bearer ${config.redisToken}`, "Content-Type": "application/json" },
    body: JSON.stringify(["EVAL", rateScript, 2, key + ":" + digest(config.secret, `${window}:${ip}`), key + ":total", 8, 100, windowSeconds]),
    signal: timeout(), cache: "no-store", redirect: "error",
  });
  if (!response.ok) throw new Error("rate-limit-unavailable");
  const payload = await response.json() as { result?: number };
  if (payload.result !== 1 && payload.result !== 0) throw new Error("rate-limit-invalid");
  return { allowed: payload.result === 1, retryAfter: windowSeconds - epoch % windowSeconds };
}

export async function verifyChallenge(token: string, config: LiveConfig, fetcher = fetch) {
  if (!token) return false;
  const response = await fetcher("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    body: new URLSearchParams({ secret: config.turnstileSecret, response: token }),
    signal: timeout(), cache: "no-store", redirect: "error",
  });
  if (!response.ok) throw new Error("challenge-unavailable");
  const payload = await response.json() as {
    success?: boolean; hostname?: string; action?: string; "error-codes"?: string[];
  };
  if (payload["error-codes"]?.some((code) => ["internal-error", "invalid-input-secret", "missing-input-secret"].includes(code))) {
    throw new Error("challenge-configuration");
  }
  return payload.success === true && payload.hostname === config.hostname && payload.action === challengeAction;
}

export async function sendContactEmail(email: ContactEmail, key: string, config: LiveConfig, fetcher = fetch) {
  const response = await fetcher("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${config.resendKey}`, "Content-Type": "application/json", "Idempotency-Key": key,
    },
    body: JSON.stringify(email), signal: timeout(), cache: "no-store", redirect: "error",
  });
  if (!response.ok) return false;
  const payload = await response.json() as { id?: unknown };
  return typeof payload.id === "string" && payload.id.length > 0;
}
