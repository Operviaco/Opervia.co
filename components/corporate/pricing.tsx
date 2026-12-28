import { Section, TextLink } from "./ui";

const plans = [
  { name:"Free", price:"$0", invoices:"5" },
  { name:"Starter", price:"$9", invoices:"25" },
  { name:"Growth", price:"$19", invoices:"60" },
  { name:"Business", price:"$39", invoices:"150" },
  { name:"Enterprise", price:"Custom pricing", invoices:"Above 150" },
] as const;

export function PricingSection({ heading = true }: { heading?: boolean }) {
  return <Section tone="sage" id="audit-pricing">
    <div className="co-section-head">
      {heading && <h2>Start free. Pay as you grow.</h2>}
      <p>Planned launch prices for Opervia Audit in USD. All plans are intended to include the same commercial features. The permanent free plan includes five invoice audits per month.</p>
    </div>
    <table className="co-pricing">
      <caption>Opervia Audit planned launch pricing</caption>
      <thead><tr><th scope="col">Plan</th><th scope="col">Monthly price</th><th scope="col">Invoices per month</th></tr></thead>
      <tbody>{plans.map((plan) => <tr key={plan.name}>
        <th scope="row">{plan.name}</th><td><strong>{plan.price}</strong>{plan.name !== "Enterprise" && <span> / month</span>}</td><td>{plan.invoices}</td>
      </tr>)}</tbody>
    </table>
    <div className="co-section-tail"><TextLink href="/early-access">Request early access</TextLink></div>
  </Section>;
}
