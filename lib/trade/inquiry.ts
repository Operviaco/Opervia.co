import { z } from "zod";
import { headerEmail } from "../contact/schema.ts";
import { getContactConfig } from "../contact/config.ts";
import { emailLayout, escapeHtml, type ContactEmail } from "../contact/email.ts";
import { handleInquiry } from "../contact/handler.ts";
import { categories, locales, type Locale } from "./routes.ts";

const single = (max: number) => z.string().trim().min(1).max(max)
  .refine((text) => !/[\u0000-\u001f\u007f]/u.test(text));
const optional = <T extends z.ZodType<string>>(rule: T) => z.union([z.literal(""), rule]).default("");

export const sourcingSchema = z.strictObject({
  locale: z.enum(locales),
  fullName: single(100),
  companyName: single(120),
  email: headerEmail,
  phone: optional(z.string().trim().min(6).max(40).regex(/^[+\d .()#x-]+$/iu).refine((value) => value.replace(/\D/g, "").length >= 6)),
  country: single(100),
  category: z.enum(categories),
  product: single(200),
  quantity: z.string().trim().regex(/^[1-9][0-9]{0,8}$/u),
  budget: optional(single(100)),
  destination: single(180),
  details: optional(z.string().trim().max(2500).refine((text) => !/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/u.test(text))),
  reference: optional(z.url({ protocol: /^https?$/u }).max(500).refine((value) => {
    const url = new URL(value);
    return !url.username && !url.password;
  })),
  privacy: z.literal(true),
  token: z.string().max(2048).default(""),
  companyFax: z.string().max(120).default(""),
});

type SourcingInquiry = Omit<z.output<typeof sourcingSchema>, "token" | "companyFax">;

const acknowledgement: Record<Locale, { subject: string; heading: string; message: string; reply: string }> = {
  en: { subject:"Opervia received your sourcing inquiry", heading:"Thank you for your inquiry", message:"We received your request and will review the product details and delivery destination.", reply:"Reply to this email if you want to add any details." },
  tr: { subject:"Opervia tedarik talebinizi aldı", heading:"Talebiniz için teşekkür ederiz", message:"Talebinizi aldık. Ürün bilgilerini ve teslimat yerini inceleyeceğiz.", reply:"Eklemek istediğiniz bir bilgi varsa bu e-postayı yanıtlayabilirsiniz." },
  ja: { subject:"Opervia｜調達のお問い合わせを承りました", heading:"お問い合わせありがとうございます", message:"調達のご依頼を受け付けました。製品情報と配送先を確認いたします。", reply:"追加の情報がございましたら、このメールにご返信ください。" },
};

export function sourcingEmails(data: SourcingInquiry, from: string, to: string) {
  const rows = [
    ["Language", data.locale], ["Name", data.fullName], ["Company", data.companyName], ["Business email", data.email],
    ["Phone", data.phone], ["Country", data.country], ["Category", data.category], ["Product / model", data.product],
    ["Quantity", data.quantity], ["Budget", data.budget], ["Delivery destination", data.destination],
    ["Additional information", data.details], ["Reference URL", data.reference], ["Privacy acknowledged", "Yes"],
  ].filter(([, value]) => value);
  const heading = "New Opervia sourcing inquiry";
  const summary = rows.map(([label, value]) => `<p style="overflow-wrap:anywhere"><strong>${label}</strong><br>${escapeHtml(value).replace(/\n/g, "<br>")}</p>`).join("");
  const info = acknowledgement[data.locale];
  const notification: ContactEmail = {
    from, to, reply_to: data.email, subject: heading,
    html: emailLayout(heading, summary, "Reply to this email to contact the buyer."),
    text: heading + "\n\n" + rows.map(([label, value]) => `${label}: ${value}`).join("\n"),
  };
  const confirmation: ContactEmail = {
    from, to: data.email, reply_to: to, subject: info.subject,
    html: emailLayout(info.heading, `<p>${info.message}</p><p>${info.reply}</p>`, "Opervia", data.locale),
    text: `${info.heading}\n\n${info.message}\n\n${info.reply}\n\nOpervia`,
  };
  return { notification, acknowledgement: confirmation };
}

export function sourcingConfig(env: NodeJS.ProcessEnv = process.env) {
  const config = getContactConfig(env);
  if (config.mode !== "off" || env.VERCEL_ENV !== "preview") return config;
  const origins = [env.VERCEL_URL, env.VERCEL_BRANCH_URL]
    .filter((host): host is string => Boolean(host && /^[a-z0-9-]+\.vercel\.app$/u.test(host)))
    .map((host) => `https://${host}`);
  return { mode: "preview" as const, origins };
}

export function handleSourcing(request: Request, config = sourcingConfig(), dependencies?: Parameters<typeof handleInquiry>[4]) {
  return handleInquiry(request, config, sourcingSchema, sourcingEmails, dependencies, "sourcing");
}
