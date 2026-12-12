import Link from "next/link";
import { ArrowUpRight, Mail } from "lucide-react";
import { TrackedLink } from "../../analytics/components";
import { ContactForm } from "../../components/contact-form";
import { PageLayout } from "../../components/page-layout";
import { getContactConfig } from "../../lib/contact/config";
import { pageMetadata } from "../../lib/seo";
import { emailLink, site } from "../../lib/site";

export const dynamic = "force-dynamic";
const info = {
  title: "Contact",
  description: "Contact Opervia about a project or a business problem you want to solve.",
  path: "/contact",
};

export const metadata = pageMetadata(info);

export default function ContactPage() {
  const config = getContactConfig();
  return <PageLayout trail={[{ label: "Contact", path: info.path }]} title={info.title} className="contact-page">
    <div className="shell project-contact-layout">
      <ContactForm mode={config.mode} siteKey={config.mode === "live" ? config.turnstileKey : undefined} />
      <aside className="detail-panel contact-panel">
        <span className="icon-tile"><Mail size={21} aria-hidden="true" /></span>
        <h2>Prefer email?</h2>
        <TrackedLink className="inline-link contact-email-alt" href={emailLink} analyticsEvent="contact_click"
          parameters={{ cta_location: "contact_page" }}>{site.email}</TrackedLink>
        <Link className="text-link" href="/privacy">Privacy and cookies <ArrowUpRight size={15} aria-hidden="true" /></Link>
      </aside>
    </div>
  </PageLayout>;
}
