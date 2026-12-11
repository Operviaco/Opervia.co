import Link from "next/link";
import { PageLayout } from "../../components/page-layout";
import { pageMetadata } from "../../lib/seo";

const info = {
  title: "Website terms",
  description: "Information about using the Opervia website, evaluating public demos, and requesting software development.",
  path: "/terms",
};

export const metadata = pageMetadata(info);

export default function TermsPage() {
  return <PageLayout trail={[{ label: "Terms", path: info.path }]} title={info.title} description={info.description}>
    <div className="shell section prose legal-copy">
      <h2>Software demonstrations</h2>
      <p>Public demonstrations are available for evaluation. Use sample data when exploring a demo and verify outputs before relying on them for a business decision. A public demo does not establish a subscription or service agreement.</p>
      <h2>Project inquiries</h2>
      <p>Sending an inquiry starts a conversation about your requirements. Any project scope, fees, delivery arrangements, and support terms are agreed separately in writing.</p>
      <h2>Questions</h2>
      <p>Contact us through the <Link className="inline-link" href="/contact">project inquiry page</Link> or read our <Link className="inline-link" href="/privacy">privacy and cookies policy</Link>.</p>
    </div>
  </PageLayout>;
}
