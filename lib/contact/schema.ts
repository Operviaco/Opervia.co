import { z } from "zod";

const singleLine = (label: string, max: number) => z.string()
  .trim()
  .min(1, `Enter your ${label}.`)
  .max(max, `Use ${max} characters or fewer.`)
  .refine((text) => !/[\u0000-\u001F\u007F]/u.test(text), "Use one line without control characters.");
export const headerEmail = z.string().trim().max(254)
  .refine((address) => !/[\u0000-\u0020\u007F]/u.test(address), "Enter one email address.")
  .pipe(z.email({ error: "Enter a valid email address." }));

export const inquirySchema = z.strictObject({
  fullName: singleLine("full name", 100),
  companyName: z.string().trim().max(120, "Use 120 characters or fewer.")
    .refine((text) => !/[\u0000-\u001F\u007F]/u.test(text), "Use one line without control characters.").default(""),
  email: headerEmail.transform((email) => {
    const separator = email.lastIndexOf("@");
    return email.slice(0, separator + 1) + email.slice(separator + 1).toLowerCase();
  }),
  description: z.string().trim().min(1, "Enter a message.")
    .max(3000, "Use 3,000 characters or fewer.")
    .refine((text) => !/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/u.test(text), "Remove unsupported control characters.")
    .transform((text) => text.replace(/\r\n?/g, "\n")),
  privacy: z.literal(true, { error: "Acknowledge the privacy policy to continue." }),
});

export const contactRequestSchema = inquirySchema.extend({
  token: z.string().max(2048).default(""),
  companyFax: z.string().max(120).default(""),
});

export type Inquiry = z.output<typeof inquirySchema>;
