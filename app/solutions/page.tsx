import { PageLayout } from "../../components/page-layout";
import { ProjectInquiryCTA } from "../../components/project-inquiry";
import { SolutionCards } from "../../components/solution-card";
import { pageMetadata } from "../../lib/seo";

const info = {
  title: "Custom Software Solutions",
  description: "Explore development capabilities for business management, workflow automation, reporting, and tailored web applications.",
  path: "/solutions",
};

export const metadata = pageMetadata(info);

export default function SolutionsPage() {
  return <PageLayout trail={[{ label: "Solutions", path: info.path }]} title={info.title} description={info.description}>
    <section className="section shell" aria-labelledby="solutions-list-title">
      <div className="section-heading">
        <h2 id="solutions-list-title">Where we can help</h2>
        <p>Choose a capability to see the business problems it addresses, an example workflow, and what to bring to a first conversation.</p>
      </div>
      <SolutionCards />
    </section>
    <ProjectInquiryCTA />
  </PageLayout>;
}
