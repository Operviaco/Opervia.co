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
      <h2>Website requests and contact</h2>
      <p>Our hosting provider may receive request metadata such as IP addresses and user-agent information. The contact page opens a draft in your own email app. If you send it, your email provider delivers the contents to <TrackedLink className="inline-link" href={emailLink} analyticsEvent="contact_click" parameters={{ cta_location: "privacy" }}>{site.email}</TrackedLink>. We use the information you choose to share to understand and respond to your inquiry. Site analytics can record a click on the draft link, without receiving the message contents.</p>
    </div>
  </PageLayout>;
}
