import type { Metadata } from "next";
import Link from "next/link";
import { AnalyticsPolicy } from "../../analytics/policy";
import { TrackedLink } from "../../analytics/components";
import { Wordmark } from "../../components/wordmark";
import { emailLink, site } from "../../lib/site";

export const metadata: Metadata = {
  title: "Privacy and cookies | Opervia",
  description: "How Opervia handles site data, cookies, and your privacy choices.",
  alternates: { canonical: "/privacy" },
  openGraph: { title: "Privacy and cookies | Opervia", url: "/privacy" },
};

export default function PrivacyPage() {
  return <>
    <header className="site-header"><div className="shell header-inner"><Wordmark href="/" /></div></header>
    <main className="shell section corporate-privacy">
      <Link href="/" className="text-link">Back to Opervia</Link>
      <h1>Privacy and cookies</h1>
      <p>This policy explains how Opervia’s corporate website uses browser storage and optional site measurement.</p>
      <AnalyticsPolicy />
      <h2>Website requests and contact</h2>
      <p>Our hosting provider may receive request metadata such as IP addresses and user-agent information. If you email us, your email provider delivers the information you choose to send to <TrackedLink href={emailLink} analyticsEvent="contact_click" parameters={{ cta_location: "privacy" }}>{site.email}</TrackedLink>.</p>
    </main>
  </>;
}
