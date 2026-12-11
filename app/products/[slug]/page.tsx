import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ArrowUpRight, Check } from "lucide-react";
import { PageLayout } from "../../../components/page-layout";
import { DemoLink } from "../../../components/product-card";
import { ProductScreenshot } from "../../../components/product-screenshot";
import { ProjectInquiryCTA } from "../../../components/project-inquiry";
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
  return pageMetadata({ ...product, path: productPath(product.slug), image: product.screenshot.src });
}

export default async function ProductPage({ params }: Props) {
  const product = await readProduct(params);
  const related = showcases.filter(({ relatedProduct }) => relatedProduct === product.slug);
  return <PageLayout title={product.title} description={product.tagline}
    trail={[{ label: "Products", path: "/products" }, { label: product.title, path: productPath(product.slug) }]}
    actions={<>
      <DemoLink className="button button-primary" product={product} />
      <a className="button button-secondary" href={product.url}>Visit Product Website <ArrowUpRight size={16} aria-hidden="true" /></a>
    </>}>
    <StructuredData data={{
      "@context": "https://schema.org", "@type": "WebApplication", name: product.title,
      url: product.url, applicationCategory: "BusinessApplication", operatingSystem: "Web browser",
      description: product.description, publisher: { "@id": organization["@id"] },
    }} />
    <div className="shell section detail-layout">
      <div className="detail-copy prose">
        <section>
          <p className="status"><span aria-hidden="true" />{product.status}</p>
          <h2>From project costs to customer-ready quotes</h2>
          <p>{product.description}</p>
          <p>The public demo runs in your browser and uses local storage. You can use sample data or try the workflow with your own spreadsheet. No account or credit card is required.</p>
        </section>
        {related.length > 0 && <section>
          <h2>See how it works</h2>
          {related.map((entry) => <Link className="text-link" href={showcasePath(entry.slug)} key={entry.slug}>
            {entry.title} <ArrowRight size={16} aria-hidden="true" />
          </Link>)}
        </section>}
      </div>
      <aside className="detail-panel">
        <h2>What the demo supports</h2>
        <ul className="feature-list">
          {product.features.map((feature) => <li key={feature}><Check size={16} aria-hidden="true" />{feature}</li>)}
        </ul>
        <p>Internal costs and margins stay separate from customer-facing documents.</p>
      </aside>
      <div className="detail-visual"><ProductScreenshot shot={product.screenshot} /></div>
    </div>
    <ProjectInquiryCTA />
  </PageLayout>;
}
