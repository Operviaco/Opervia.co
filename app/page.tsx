import { AuditPreview } from "../components/corporate/product-preview";
import { Philosophy, Products } from "../components/corporate/products";
import { ButtonLink, Closing, Section } from "../components/corporate/ui";
import { pageMetadata } from "../lib/seo";

const description = "Practical software that helps businesses simplify operations, understand costs and make better financial decisions.";
export const metadata = pageMetadata({title:"Business Operations Software",description,path:"/"});

export default function Home() {
  return <main id="main" className="co-main" tabIndex={-1}>
    <Section tone="secondary" className="co-hero">
      <div className="co-hero-grid">
        <div className="co-hero-copy">
          <p className="co-eyebrow">Business operations software</p>
          <h1>Better operations.<br /> <span>Smarter business.</span></h1>
          <p className="co-lede">{description}</p>
          <div className="co-actions"><ButtonLink href="#products">Explore our products</ButtonLink></div>
        </div>
        <div className="co-hero-visual"><AuditPreview /></div>
      </div>
    </Section>
    <div id="solutions"><Products /></div>
    <div id="about"><Philosophy /></div>
    <Closing />
  </main>;
}
