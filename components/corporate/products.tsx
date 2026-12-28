import { FileCheck2, FileSpreadsheet } from "lucide-react";
import { ButtonLink, Section, TextLink } from "./ui";

export function Products({ title = "Purpose-built tools for better business." }: { title?: string }) {
  return <Section tone="primary" id="products">
    <div className="co-section-head"><h2>{title}</h2></div>
    <div className="co-grid co-grid--two">
      <article className="co-product co-product--audit">
        <FileCheck2 size={25} strokeWidth={1.5} aria-hidden="true" />
        <h3>Opervia Audit</h3><p>Supplier invoice reconciliation and cost intelligence for Shopify merchants.</p>
        <div className="co-product-action"><ButtonLink href="/audit">Explore Audit</ButtonLink><span>Early access in preparation</span></div>
      </article>
      <article className="co-product co-product--quote">
        <FileSpreadsheet size={25} strokeWidth={1.5} aria-hidden="true" />
        <h3>Opervia Quote</h3><p>Practical quoting and calculation tools for everyday business operations.</p>
        <div className="co-product-action"><ButtonLink href="/products/opervia-quote" variant="secondary">Explore Quote</ButtonLink></div>
      </article>
    </div>
    <div className="co-section-tail"><TextLink href="/tools">Explore free business tools</TextLink></div>
  </Section>;
}

const principles = [
  ["Clarity", "Understand the numbers that matter."],
  ["Accuracy", "Make decisions with reliable information."],
  ["Accessibility", "Practical tools without unnecessary complexity."],
] as const;

export function Philosophy() {
  return <Section tone="surface" id="approach" className="co-philosophy">
    <h2>Business software should simplify, not complicate.</h2>
    <div className="co-grid co-grid--three">{principles.map(([title,description]) => <article key={title}>
      <h3>{title}</h3><p>{description}</p>
    </article>)}</div>
  </Section>;
}
