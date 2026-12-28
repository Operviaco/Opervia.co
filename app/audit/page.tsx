import { ClipboardList, Currency, TrendingUp } from "lucide-react";
import { AuditPreview } from "../../components/corporate/product-preview";
import { PricingSection } from "../../components/corporate/pricing";
import { ButtonLink, Section } from "../../components/corporate/ui";
import { pageMetadata } from "../../lib/seo";

const description = "Reconcile invoices, understand purchasing costs and protect your margins. Built for retailers who value financial accuracy.";
export const metadata = pageMetadata({title:"Opervia Audit for Shopify",description:"Opervia Audit is in development for Shopify merchants. Explore planned supplier invoice reconciliation, purchasing cost analysis, and early access.",path:"/audit"});

const capabilities = [
  { Icon:ClipboardList, title:"Invoice Intelligence", description:"Compare supplier invoices against purchase orders and received inventory." },
  { Icon:Currency, title:"Currency Intelligence", description:"Separate supplier price changes from exchange-rate movements." },
  { Icon:TrendingUp, title:"Margin Intelligence", description:"Understand how changing supplier costs could affect future profitability." },
] as const;

export default function Audit() {
  return <main id="main" className="co-main" tabIndex={-1}>
    <Section tone="surface" className="co-hero"><div className="co-hero-grid">
      <div className="co-hero-copy"><p className="co-eyebrow">Opervia Audit / For Shopify</p>
        <h1>Greater control over supplier costs.</h1>
        <p className="co-lede">{description}</p>
        <div className="co-actions"><ButtonLink href="/early-access">Request early access</ButtonLink><ButtonLink href="#capabilities" variant="secondary">Explore product</ButtonLink></div>
        <p className="co-status-copy">In development. Early access in preparation.</p>
      </div><div className="co-hero-visual"><AuditPreview /></div>
    </div></Section>
    <Section id="capabilities"><div className="co-section-head"><h2>Planned product capabilities</h2>
      <p>These capabilities describe the intended commercial product. Opervia Audit is currently in development.</p></div>
      <div className="co-grid co-grid--three">{capabilities.map(({Icon,title,description}) => <article className="co-feature" key={title}>
        <Icon size={23} strokeWidth={1.5} aria-hidden="true" /><h3>{title}</h3><p>{description}</p>
      </article>)}</div>
    </Section>
    <PricingSection />
  </main>;
}
