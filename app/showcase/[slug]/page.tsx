import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ArrowUpRight, Check } from "lucide-react";
import { PageLayout } from "../../../components/page-layout";
import { DemoLink } from "../../../components/product-card";
import { ProductScreenshot } from "../../../components/product-screenshot";
import { ProjectInquiryCTA } from "../../../components/project-inquiry";
import { SolutionCards } from "../../../components/solution-card";
import { productPath, products, showcasePath, showcases } from "../../../lib/catalog";
import { pageMetadata } from "../../../lib/seo";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return showcases.map(({ slug }) => ({ slug }));
}

async function readEntry(params: Props["params"]) {
  const { slug } = await params;
  return showcases.find((entry) => entry.slug === slug) ?? notFound();
}

export async function generateMetadata({ params }: Props) {
  const entry = await readEntry(params);
  return pageMetadata({ ...entry, path: showcasePath(entry.slug), image: entry.screenshots[0]?.src });
}

export default async function ShowcaseDetailPage({ params }: Props) {
  const entry = await readEntry(params);
  const product = products.find(({ slug }) => slug === entry.relatedProduct);
  const demo = entry.demoUrl;
  return <PageLayout title={entry.title} description={entry.description}
    trail={[{ label: "Showcase", path: "/showcase" }, { label: entry.title, path: showcasePath(entry.slug) }]}
    actions={demo && (product && demo === product.demoUrl
      ? <DemoLink className="button button-primary" product={product} location="showcase" />
      : <a className="button button-primary" href={demo}>Try Live Demo <ArrowUpRight size={16} aria-hidden="true" /></a>)}>
    <div className="shell section detail-layout">
      <div className="detail-copy prose">
        <section><h2>The business problem</h2><p>{entry.problem}</p></section>
        <section><h2>How the software helps</h2><p>{entry.solution}</p></section>
        {product && <Link className="text-link" href={productPath(product.slug)}>View {product.title} <ArrowRight size={16} aria-hidden="true" /></Link>}
      </div>
      <aside className="detail-panel">
        <div className="entry-meta"><span>{entry.category}</span><span className="status"><span aria-hidden="true" />{entry.status}</span></div>
        <h2>Key features</h2>
        <ul className="feature-list">
          {entry.features.map((feature) => <li key={feature}><Check size={16} aria-hidden="true" />{feature}</li>)}
        </ul>
        <h3>Applicable to</h3>
        <p>{entry.industries.join(", ")}.</p>
      </aside>
      {entry.screenshots.map((shot) => <div className="detail-visual" key={shot.src}><ProductScreenshot shot={shot} /></div>)}
    </div>
    <section className="section section-tint" aria-labelledby="walkthrough-title">
      <div className="shell">
        <div className="section-heading"><h2 id="walkthrough-title">Try the workflow</h2></div>
        <ol className="approach-grid walkthrough">
          {entry.walkthrough.map(({ title, text }, index) => <li key={title}>
            <span aria-hidden="true" className="stage-number">{String(index + 1).padStart(2, "0")}</span>
            <h3>{title}</h3><p>{text}</p>
          </li>)}
        </ol>
      </div>
    </section>
    {entry.relatedSolutions.length > 0 && <section className="section" aria-labelledby="related-title">
      <div className="shell">
        <div className="section-heading"><h2 id="related-title">Related solutions</h2></div>
        <SolutionCards selected={entry.relatedSolutions} />
      </div>
    </section>}
    <ProjectInquiryCTA />
  </PageLayout>;
}
