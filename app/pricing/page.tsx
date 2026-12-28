import { PricingSection } from "../../components/corporate/pricing";
import { PageIntro, Section, TextLink } from "../../components/corporate/ui";
import { pageMetadata } from "../../lib/seo";

export const metadata = pageMetadata({title:"Product Pricing",description:"See planned launch pricing for Opervia Audit and explore the existing Opervia Quote demo.",path:"/pricing"});

export default function Pricing() {
  return <main id="main" className="co-main" tabIndex={-1}>
    <PageIntro eyebrow="Opervia Audit" title="Start free. Pay as you grow." description="Planned Audit pricing based on your monthly supplier invoice volume." />
    <PricingSection heading={false} />
    <Section><div className="co-section-head"><h2>Opervia Quote</h2><p>Explore the existing browser-based Quote demo.</p></div>
      <TextLink href="/products/opervia-quote">Explore Quote</TextLink>
    </Section>
  </main>;
}
