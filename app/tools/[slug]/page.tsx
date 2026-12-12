import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { TrackedLink } from "../../../analytics/components";
import { PageLayout } from "../../../components/page-layout";
import { StructuredData } from "../../../components/structured-data";
import { Calculator } from "../../../components/tools/calculator";
import { ToolCards } from "../../../components/tools/tool-cards";
import { productPath, solutionPath, solutions } from "../../../lib/catalog";
import { organization, pageMetadata } from "../../../lib/seo";
import { site } from "../../../lib/site";
import { tools } from "../../../lib/tools/catalog";
import { toolPath, toolRegistry } from "../../../lib/tools/ids";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return tools.map(({ slug }) => ({ slug }));
}

async function readTool(params: Props["params"]) {
  const { slug } = await params;
  return tools.find((tool) => tool.slug === slug) ?? notFound();
}

export async function generateMetadata({ params }: Props) {
  const tool = await readTool(params);
  return pageMetadata({ title: tool.seoTitle, description: tool.description, path: toolPath(tool.slug) });
}

export default async function ToolPage({ params }: Props) {
  const tool = await readTool(params);
  const path = toolPath(tool.slug);
  const solution = solutions.find(({ slug }) => slug === tool.solution);
  const tracking = { tool_name: tool.slug, tool_category: toolRegistry[tool.slug], cta_location: "tool_cta" } as const;
  return <PageLayout title={tool.title} description={tool.intro}
    trail={[{ label: "Free Tools", path: "/tools" }, { label: tool.title, path }]}>
    <StructuredData data={{
      "@context": "https://schema.org", "@type": "WebApplication", "@id": site.url + path + "#calculator",
      name: tool.title, description: tool.description, url: site.url + path, applicationCategory: "BusinessApplication",
      operatingSystem: "Web browser", isAccessibleForFree: true, publisher: { "@id": organization["@id"] },
    }} />
    <div className="shell tool-main">
      <Calculator slug={tool.slug} title={tool.title} />
      <p className="tool-local-note">Calculations, copy, and downloads use your browser. No account required.</p>
    </div>
    <section className="section section-tint" aria-labelledby="tool-method-title"><div className="shell tool-explanation">
      <div className="prose"><h2 id="tool-method-title">How the calculation works</h2>
        <dl className="tool-formulas">{tool.formulas.map(({ label, text }) => <div key={label}><dt>{label}</dt><dd>{text}</dd></div>)}</dl>
        <h3>Assumptions</h3><p>{tool.assumptions}</p>
      </div>
      <div className="tool-example prose"><h3>Business example</h3><p>{tool.example}</p></div>
    </div></section>
    <section className="section shell" aria-labelledby="tool-faq-title">
      <div className="section-heading"><h2 id="tool-faq-title">Frequently asked questions</h2></div>
      <div className="tool-faq">{tool.faq.map(({ question, answer }) =>
        <details key={question}><summary>{question}</summary><p>{answer}</p></details>)}</div>
    </section>
    <section className="section section-tint" aria-labelledby="tool-related-title"><div className="shell">
      <div className="section-heading"><h2 id="tool-related-title">Related tools</h2></div>
      <ToolCards tools={tool.related.flatMap((slug) => tools.filter((entry) => entry.slug === slug))} />
    </div></section>
    <section className="inquiry-section" aria-labelledby="tool-conversion-title"><div className="shell inquiry-inner">
      <div>
        <h2 id="tool-conversion-title">{tool.cta}</h2>
        {tool.conversion === "quote" && <p>Open the free Opervia Quote demo to explore estimate and quotation workflows.</p>}
      </div>
      <div className="tool-conversion-actions">
        {tool.conversion === "quote" && <>
          <TrackedLink className="button button-light" href="https://quote.opervia.co/app?sample=1"
            analyticsEvent="demo_click" parameters={{ ...tracking, product_name: "opervia_quote" }}>
            Try Opervia Quote <ArrowUpRight size={16} aria-hidden="true" />
          </TrackedLink>
          <Link href={productPath("opervia-quote")}>View product details <ArrowRight size={15} aria-hidden="true" /></Link>
        </>}
        {tool.conversion === "project" &&
          <TrackedLink className="button button-light" href="/contact" analyticsEvent="contact_click" parameters={tracking}>
            Discuss your project <ArrowUpRight size={16} aria-hidden="true" />
          </TrackedLink>}
        {solution && (tool.conversion === "solution" || tool.conversion === "project") &&
          <Link className={tool.conversion === "solution" ? "button button-light" : undefined} href={solutionPath(tool.solution)}>
            {solution.title} <ArrowRight size={16} aria-hidden="true" />
          </Link>}
        {solution && tool.conversion === "quote" && <Link href={solutionPath(tool.solution)}>{solution.title} <ArrowRight size={15} aria-hidden="true" /></Link>}
      </div>
    </div></section>
  </PageLayout>;
}
