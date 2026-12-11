import Link from "next/link";
import { ArrowUpRight, Mail } from "lucide-react";
import { TrackedLink } from "../../analytics/components";
import { PageLayout } from "../../components/page-layout";
import { pageMetadata } from "../../lib/seo";
import { emailLink, inquiryLink, site } from "../../lib/site";

const info = {
  title: "Discuss Your Project",
  description: "Tell Opervia about your process, current software, and what you want to improve. Start a project inquiry by email.",
  path: "/contact",
};

export const metadata = pageMetadata(info);

export default function ContactPage() {
  return <PageLayout trail={[{ label: "Contact", path: info.path }]} title={info.title} description={info.description}>
    <div className="shell section detail-layout">
      <section className="prose">
        <h2>What to include</h2>
        <ul className="bullet-list">
          <li>Your name, company, and industry.</li>
          <li>The process you want to improve and the tools you use today.</li>
          <li>The software you have in mind and what a better result would look like.</li>
          <li>Your budget or timeline, if you would like to share them.</li>
        </ul>
        <p>Leave customer records, passwords, and confidential documents out of the first email.</p>
        <Link className="text-link" href="/privacy">How we handle your information <ArrowUpRight size={16} aria-hidden="true" /></Link>
      </section>
      <aside className="detail-panel contact-panel">
        <span className="icon-tile"><Mail size={21} aria-hidden="true" /></span>
        <h2>Start by email</h2>
        <p>Open a draft in your email app, add your details, and send it when you are ready.</p>
        <TrackedLink className="button button-primary" href={inquiryLink} analyticsEvent="project_inquiry_started" parameters={{ cta_location: "contact_page" }}>
          Open Email Draft <ArrowUpRight size={16} aria-hidden="true" />
        </TrackedLink>
        <p>Or email <TrackedLink className="inline-link" href={emailLink} analyticsEvent="contact_click" parameters={{ cta_location: "contact_page" }}>{site.email}</TrackedLink>.</p>
      </aside>
    </div>
  </PageLayout>;
}
