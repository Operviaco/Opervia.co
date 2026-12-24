import type { Inquiry } from "./schema.ts";

export type ContactEmail = {
  from: string; to: string; reply_to: string; subject: string; html: string; text: string;
};

export const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (last) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[last]!);

// Inline layout and a fluid container support narrow email clients without remote assets.
export function emailLayout(heading: string, content: string, footer: string, locale = "en") {
  return `<!doctype html><html lang="${locale}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${heading}</title></head><body style="margin:0;background:#f3f6fa;color:#142438;font-family:Arial,sans-serif">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f3f6fa"><tr><td align="center" style="padding:24px 12px">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;background:#fff;border:1px solid #d8e0eb;border-radius:8px">
  <tr><td style="background:#142438;color:#fff;padding:20px 24px;font-size:22px;font-weight:bold">Opervia</td></tr>
  <tr><td style="padding:24px;line-height:1.6"><h1 style="margin:0 0 18px;font-size:25px;line-height:1.25">${heading}</h1>${content}</td></tr>
  <tr><td style="border-top:1px solid #e2e8f0;padding:16px 24px;font-size:13px;color:#52627a">${footer}</td></tr>
  </table></td></tr></table></body></html>`;
}

export function contactEmails(inquiry: Inquiry, from: string, recipient: string) {
  const fields = [
    ["Full name", inquiry.fullName], ["Company", inquiry.companyName], ["Email address", inquiry.email],
    ["Privacy acknowledged", "Yes"],
  ].filter(([, value]) => value);
  const summary = fields.map(([label, value]) =>
    `<p style="margin:0;padding:8px 0;border-bottom:1px solid #e2e8f0;word-break:break-word"><strong>${label}</strong><br>${escapeHtml(value)}</p>`).join("");
  const notification: ContactEmail = {
    from, to: recipient, reply_to: inquiry.email, subject: "New Opervia project inquiry",
    html: emailLayout("New project inquiry", summary +
      `<h2 style="font-size:18px;margin:20px 0 8px">Message</h2><p style="margin:0;word-break:break-word">${escapeHtml(inquiry.description).replace(/\n/g, "<br>")}</p>`,
    "Reply to this email to contact the person who submitted the inquiry."),
    text: "New Opervia project inquiry\n\n" + fields.map(([label, value]) => `${label}: ${value}`).join("\n")
      + `\n\nMessage\n${inquiry.description}\n\nReply to contact the sender.`,
  };
  const acknowledgement: ContactEmail = {
    from, to: inquiry.email, reply_to: recipient, subject: "We received your Opervia project inquiry",
    html: emailLayout("Thanks for contacting Opervia", `<p style="margin:0 0 16px">Hello ${escapeHtml(inquiry.fullName)},</p><p style="margin:0 0 16px">We received your project inquiry. Our team will review what you shared and follow up if we need more information or can suggest a next step.</p><p style="margin:0">You can reply to this email if you want to add context.</p>`,
      "Opervia · Better software. Simpler business."),
    text: `Hello ${inquiry.fullName},\n\nWe received your project inquiry. Our team will review what you shared and follow up if we need more information or can suggest a next step.\n\nYou can reply to this email if you want to add context.\n\nOpervia`,
  };
  return { notification, acknowledgement };
}
