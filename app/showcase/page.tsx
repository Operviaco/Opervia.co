import { PageLayout } from "../../components/page-layout";
import { ProjectInquiryCTA } from "../../components/project-inquiry";
import { ShowcaseCard } from "../../components/showcase-card";
import { showcases } from "../../lib/catalog";
import { pageMetadata } from "../../lib/seo";

const info = {
  title: "Live Demos",
  description: "Explore interactive Opervia business applications. Try a sample workflow and see what the software can do.",
  path: "/showcase",
};

export const metadata = pageMetadata(info);

export default function ShowcasePage() {
  return <PageLayout trail={[{ label: "Live Demos", path: info.path }]} title={info.title} description={info.description}>
    <section className="shell section" aria-labelledby="showcase-title">
      <div className="section-heading"><h2 id="showcase-title">Explore a working application</h2><p>Try a sample project to understand how the application handles a complete business workflow.</p></div>
      <div className="stack-cards">{showcases.map((entry) => <ShowcaseCard key={entry.slug} entry={entry} />)}</div>
    </section>
    <ProjectInquiryCTA />
  </PageLayout>;
}
