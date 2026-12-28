import { EarlyAccessForm } from "../../components/corporate/early-access-form";
import { PageIntro, Section, TextLink } from "../../components/corporate/ui";
import { previewOrigins } from "../../lib/corporate/early-access";
import { pageMetadata } from "../../lib/seo";

export const metadata = {
  ...pageMetadata({title:"Audit Early Access",description:"Preview Opervia Audit’s early access form and learn about the planned Founding Merchant Program.",path:"/early-access"}),
  robots:{index:false,follow:true},
};
export const dynamic = "force-dynamic";

export default function EarlyAccess() {
  return <main id="main" className="co-main" tabIndex={-1}>
    <PageIntro eyebrow="Opervia Audit" title="Request early access" description="Help shape how Opervia Audit supports Shopify merchants with supplier invoice checks." />
    <Section><div className="co-form-layout">
      <div>{previewOrigins().length ? <EarlyAccessForm /> : <div className="co-panel"><h2>Early access is in preparation</h2>
        <p>Registration will open after review.</p><TextLink href="/audit">Explore Audit</TextLink></div>}</div>
      <aside className="co-panel co-tone--surface"><h2>Founding Merchant Program</h2>
        <p>The first 10 participating merchants will be invited to give product feedback.</p>
        <p>The planned permanent free plan includes five invoice audits per month and all available commercial features.</p>
        <p>Joining carries no payment commitment. Invitations will follow when the product is ready for early access.</p>
        <TextLink href="/privacy">Privacy and cookies</TextLink>
      </aside>
    </div></Section>
  </main>;
}
