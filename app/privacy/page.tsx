import { AnalyticsPolicy } from "../../analytics/policy";
import { TrackedLink } from "../../analytics/components";
import { PageLayout } from "../../components/page-layout";
import { pageMetadata } from "../../lib/seo";
import { emailLink, site } from "../../lib/site";

const info = {
  title: "Privacy and cookies",
  description: "How Opervia handles site data, cookies, project inquiries, and your privacy choices.",
  path: "/privacy",
};

export const metadata = pageMetadata(info);

export default function PrivacyPage() {
  return <PageLayout trail={[{ label: info.title, path: info.path }]} title={info.title} description={info.description}>
    <div className="shell section prose legal-copy">
      <AnalyticsPolicy />
      <h2>Audit early access preview</h2>
      <p>The early access preview validates preset sample details and selected answers. It does not store registrations, send emails, or record consent. Opervia will review the privacy notice before opening enrollment.</p>
      <h2>Project inquiries</h2>
      <p>When you submit the contact form, Opervia uses the details you provide to evaluate and respond to your request. Resend processes the submitted details to send the team notification and the confirmation email. Opervia retains correspondence in its mailbox as needed to respond and keep a project record. Submitting an inquiry only authorizes contact about that inquiry.</p>
      <p>Cloudflare Turnstile processes browser and network signals to check for automated abuse. Upstash stores short-lived request counts keyed by a protected identifier derived from the network address. It receives no form fields. The website does not save a separate database record of the inquiry.</p>
      <p>With analytics consent, the website may record that you started an inquiry and that the email provider accepted its notification. Analytics events contain a fixed event name and page context, without your contact details or message.</p>
      <h2>Website requests and direct email</h2>
      <p>Our hosting provider may receive request metadata such as IP addresses and user-agent information. You can also contact <TrackedLink className="inline-link" href={emailLink} analyticsEvent="contact_click" parameters={{ cta_location: "privacy" }}>{site.email}</TrackedLink>. If you email us directly, your email provider handles delivery.</p>
    </div>
  </PageLayout>;
}
