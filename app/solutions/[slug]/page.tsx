import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Check } from "lucide-react";
import { PageLayout } from "../../../components/page-layout";
import { ProjectInquiryCTA } from "../../../components/project-inquiry";
import { SolutionCards } from "../../../components/solution-card";
import { StructuredData } from "../../../components/structured-data";
import { showcasePath, showcases, solutionPath, solutions } from "../../../lib/catalog";
import { organization, pageMetadata } from "../../../lib/seo";
import { site } from "../../../lib/site";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return solutions.map(({ slug }) => ({ slug }));
}

async function readSolution(params: Props["params"]) {
  const { slug } = await params;
  return solutions.find((solution) => solution.slug === slug) ?? notFound();
}

export async function generateMetadata({ params }: Props) {
  const solution = await readSolution(params);
  return pageMetadata({ ...solution, path: solutionPath(solution.slug) });
}

export default async function SolutionPage({ params }: Props) {
  const solution = await readSolution(params);
  const self = solutionPath(solution.slug);
  const related = showcases.filter(({ relatedSolutions }) => relatedSolutions.includes(solution.slug));
  return <PageLayout trail={[{ label: "Solutions", path: "/solutions" }, { label: solution.title, path: self }]}
    title={solution.title} description={solution.description}>
    <StructuredData data={{
      "@context": "https://schema.org", "@type": "Service", name: solution.title,
      description: solution.description, url: new URL(self, site.url).href, provider: { "@id": organization["@id"] },
    }} />
    <div className="shell section detail-layout">
      <div className="detail-copy prose">
        <section><h2>The business problem</h2><p>{solution.problem}</p></section>
        <section><h2>{solution.example.title}</h2><p>{solution.example.text}</p></section>
        {related.length > 0 && <section>
          <h2>See a related demo</h2>
          {related.map((entry) => <Link className="text-link" href={showcasePath(entry.slug)} key={entry.slug}>
            {entry.title} <ArrowRight size={16} aria-hidden="true" />
          </Link>)}
        </section>}
      </div>
      <aside className="detail-panel">
        <h2>What we can build</h2>
        <ul className="feature-list">
          {solution.capabilities.map((item) => <li key={item}><Check aria-hidden="true" size={16} />{item}</li>)}
        </ul>
        <h3>Start with this question</h3>
        <p>{solution.discussion}</p>
      </aside>
    </div>
    <section className="section section-tint" aria-labelledby="related-title">
      <div className="shell">
        <div className="section-heading"><h2 id="related-title">Related solutions</h2></div>
        <SolutionCards selected={solutions.filter(({ slug }) => slug !== solution.slug).map(({ slug }) => slug)} />
      </div>
    </section>
    <ProjectInquiryCTA />
  </PageLayout>;
}
