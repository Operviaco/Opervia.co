import { PageLayout } from "../../components/page-layout";
import { SolutionCards } from "../../components/solution-card";
import { StructuredData } from "../../components/structured-data";
import { ToolDirectory } from "../../components/tools/directory";
import { ToolCards } from "../../components/tools/tool-cards";
import { pageMetadata } from "../../lib/seo";
import { site } from "../../lib/site";
import { toolGroups, tools } from "../../lib/tools/catalog";
import { toolPath } from "../../lib/tools/ids";

const info = {
  title: "Free Business Tools",
  description: "Estimate automation ROI, project costs, employee labor costs, margins, and markups with free business calculators you can use in your browser.",
  path: "/tools",
};

export const metadata = pageMetadata(info);

export default function ToolsPage() {
  const cards = tools.map(({ slug, title, group, description }) => ({ slug, title, group, description }));
  return <PageLayout trail={[{ label: "Free Tools", path: info.path }]} title={info.title} description={info.description}>
    <StructuredData data={{
      "@context": "https://schema.org", "@type": "ItemList", name: info.title,
      itemListElement: tools.map((tool, index) => ({
        "@type": "ListItem", position: index + 1, name: tool.title, url: site.url + toolPath(tool.slug),
      })),
    }} />
    <section className="section shell" aria-labelledby="featured-tools-title">
      <div className="section-heading"><h2 id="featured-tools-title">Featured calculators</h2>
        <p>Model a process change, plan the cost of a job, or estimate the cost of employing someone.</p>
      </div>
      <ToolCards tools={tools.filter((tool) => tool.featured)} />
    </section>
    <section className="section section-tint" aria-labelledby="all-tools-title"><div className="shell">
      <div className="section-heading"><h2 id="all-tools-title">All business tools</h2></div>
      <ToolDirectory tools={cards} groups={toolGroups} />
    </div></section>
    <section className="section shell" aria-labelledby="connected-tools-title">
      <div className="section-heading"><h2 id="connected-tools-title">Related Opervia solutions</h2>
        <p>Explore software development capabilities for recurring workflows and complex business requirements.</p>
      </div>
      <SolutionCards selected={["workflow-automation", "business-management", "custom-software"]} />
    </section>
  </PageLayout>;
}
