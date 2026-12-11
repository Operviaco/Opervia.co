import { PageLayout } from "../../components/page-layout";
import { ProjectInquiryCTA } from "../../components/project-inquiry";
import { ShowcaseCard } from "../../components/showcase-card";
import { showcases } from "../../lib/catalog";
import { pageMetadata } from "../../lib/seo";

const info = {
  title: "Software Showcase",
  description: "See how Opervia software works through real product workflows and interactive demonstrations.",
  path: "/showcase",
};

export const metadata = pageMetadata(info);

export default function ShowcasePage() {
  return <PageLayout trail={[{ label: "Showcase", path: info.path }]} title={info.title} description={info.description}>
    <section className="shell section" aria-labelledby="showcase-title">
      <div className="section-heading"><h2 id="showcase-title">Working software, explained</h2></div>
      <div className="stack-cards">{showcases.map((entry) => <ShowcaseCard key={entry.slug} entry={entry} />)}</div>
    </section>
    <ProjectInquiryCTA />
  </PageLayout>;
}
