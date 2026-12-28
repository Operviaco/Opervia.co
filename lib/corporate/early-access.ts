import { z } from "zod";

export const invoiceVolumes = ["1–5", "6–25", "26–60", "61–150", "150+"] as const;
export const challenges = [
  ["price", "Unexpected supplier price increases"],
  ["quantity", "Incorrect invoice quantities"],
  ["delivery", "Missing or incomplete deliveries"],
  ["currency", "Currency fluctuations"],
  ["margins", "Tracking profit margins"],
  ["manual", "Manual invoice checking"],
] as const;
export const sampleMerchant = {
  fullName:"Sample Merchant", email:"merchant@example.com", store:"https://sample-store.myshopify.com",
} as const;

export const registration = z.strictObject({
  fullName:z.string().trim().min(1).max(100).refine((value) => !/[\x00-\x1f\x7f]/u.test(value)),
  email:z.email().max(254),
  store:z.url({protocol:/^https$/u,hostname:/^[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?\.[a-z]{2,}$/iu}).max(400)
    .refine((value) => { const url = new URL(value); return !url.username && !url.password; }),
  volume:z.enum(invoiceVolumes),
  challenges:z.array(z.enum(challenges.map(([value]) => value))).min(1).max(challenges.length)
    .refine((values) => new Set(values).size === values.length),
  comments:z.string().max(500).optional(),
  consent:z.literal(true),
});

// The preview endpoint accepts only enumerated choices, explicit consent and a blank honeypot.
export const previewRequest = registration.pick({volume:true,challenges:true,consent:true})
  .extend({companyFax:z.literal("").default("")});

export function previewOrigins(env: NodeJS.ProcessEnv = process.env) {
  if (env.VERCEL_ENV === "preview") return [env.VERCEL_URL, env.VERCEL_BRANCH_URL]
    .filter((value): value is string => !!value && /^[a-z0-9-]+\.vercel\.app$/u.test(value))
    .map((value) => `https://${value}`);
  if (!env.VERCEL_ENV && env.CONTACT_PREVIEW_MODE === "true") return ["http://localhost:3000","http://127.0.0.1:3000"];
  return [];
}
