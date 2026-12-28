import { Section, TextLink } from "./ui";

const plans = [
  { name:"Free", price:"$0", invoices:"5" },
  { name:"Starter", price:"$12", invoices:"25" },
  { name:"Growth", price:"$29", invoices:"60" },
  { name:"Business", price:"$59", invoices:"150" },
  { name:"Enterprise", price:"Custom", invoices:"Above 150" },
] as const;

export function PricingSection({ heading = true }: { heading?: boolean }) {
  return <Section tone="surface" id="audit-pricing">
    <div className="co-section-head">
      {heading && <h2>Start free. Pay as you grow.</h2>}
      <p>Opervia Audit is in development. The planned launch prices are in USD and based on monthly invoice volume. Every plan is intended to include all commercial features, including the permanent free plan.</p>
    </div>
    <table className="co-pricing">
      <caption>Opervia Audit planned launch pricing</caption>
      <thead><tr><th scope="col">Plan</th><th scope="col">Monthly price</th><th scope="col">Invoices per month</th></tr></thead>
      <tbody>{plans.map((plan) => <tr key={plan.name}>
        <th scope="row">{plan.name}</th><td><strong>{plan.price}</strong>{plan.name !== "Enterprise" && <span> / month</span>}</td><td>{plan.invoices}</td>
      </tr>)}</tbody>
    </table>
    <p className="co-pricing-note">The pricing model has no separate free trial, hidden fees, or automatic paid upgrades. Early access carries no payment commitment.</p>
    <div className="co-section-tail"><TextLink href="/early-access">Request early access</TextLink></div>
  </Section>;
}
