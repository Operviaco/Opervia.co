import { notFound } from "next/navigation";
import { Check } from "lucide-react";
import { DemoLink } from "../../../components/product-card";
import { ProductScreenshot } from "../../../components/product-screenshot";
import { ButtonLink, Closing, Section, TextLink } from "../../../components/corporate/ui";
import { StructuredData } from "../../../components/structured-data";
import { productPath, products, showcasePath, showcases } from "../../../lib/catalog";
import { organization, pageMetadata } from "../../../lib/seo";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return products.map(({ slug }) => ({ slug }));
}
async function readProduct(params: Props["params"]) {
  const { slug } = await params;
  return products.find((product) => product.slug === slug) ?? notFound();
}

export async function generateMetadata({ params }: Props) {
  const product = await readProduct(params);
  return pageMetadata({ ...product, path:productPath(product.slug), image:product.screenshot.src });
}

export default async function ProductPage({ params }: Props) {
  const product = await readProduct(params);
  const related = showcases.filter(({ relatedProduct }) => relatedProduct === product.slug);
  return <main id="main" className="co-main" tabIndex={-1}>
    <StructuredData data={{
      "@context":"https://schema.org", "@type":"WebApplication", name:product.title, url:product.url,
      applicationCategory:"BusinessApplication", operatingSystem:"Web browser", description:product.description,
      publisher:{"@id":organization["@id"]},
    }} />
    <Section tone="secondary" className="co-hero"><div className="co-hero-grid">
      <div className="co-hero-copy"><p className="co-eyebrow">Opervia Quote</p><h1>Make every quote count.</h1>
        <p className="co-lede">Simplify your business calculations and quoting process.</p>
        <div className="co-actions"><DemoLink className="co-button co-button--primary" product={product} />
          <ButtonLink href={product.url} variant="secondary">Visit Product Website</ButtonLink></div>
      </div>
      <div className="co-media co-tone--surface"><ProductScreenshot shot={product.screenshot} /></div>
    </div></Section>
    <Section><div className="co-grid co-grid--two">
      <div className="co-section-head"><h2>From project costs to customer-ready quotes</h2>
        <p>{product.description}</p>
        <p>The public demo runs in your browser and uses local storage. Use sample data or try the workflow with your own spreadsheet.</p>
        {related.map((entry) => <TextLink key={entry.slug} href={showcasePath(entry.slug)}>{entry.title}</TextLink>)}
      </div>
      <aside className="co-panel co-tone--surface"><h2>What the demo supports</h2>
        <ul className="feature-list">{product.features.map((feature) => <li key={feature}><Check size={16} aria-hidden="true" />{feature}</li>)}</ul>
        <p>Internal costs and margins stay separate from customer-facing documents.</p>
      </aside>
    </div></Section>
    <Closing />
  </main>;
}
