import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PageLayout } from "../../components/page-layout";
import { ProjectInquiryCTA } from "../../components/project-inquiry";
import { pageMetadata } from "../../lib/seo";

const info = {
  title: "Business Software Resources",
  description: "Prepare a business software project by mapping the workflow, establishing a baseline, and choosing a practical first release.",
  path: "/resources",
};
export const metadata = pageMetadata(info);

export default function ResourcesPage() {
  return <PageLayout trail={[{ label: "Resources", path: info.path }]} title={info.title} description={info.description}>
    <section className="shell section detail-layout">
      <div className="detail-copy prose">
        <section><h2>Prepare a software project brief</h2><p>A useful brief describes the work as it happens today. Start with one recurring process your team wants to improve.</p></section>
        <section><h3>Map the workflow</h3><p>Write down what starts the process, who takes each action, which systems hold the information, and how the team knows the work is complete. Capture two or three exceptions that cause delays.</p></section>
        <section><h3>Establish a baseline</h3><p>Record the volume of work, the effort spent per case, and recurring errors. Pick a measure your team can check again after a change, such as time to issue a quote or hours spent reconciling records.</p></section>
        <section><h3>Define a first release</h3><p>Choose one end-to-end task, the people who will test it, and what needs to remain available during the change. Include handoffs, exports, and an example of a successful outcome.</p></section>
      </div>
      <aside className="detail-panel">
        <h2>Continue planning</h2>
        <p>Explore development options or estimate the effort behind a workflow.</p>
        <Link href="/solutions/workflow-automation" className="text-link">Workflow automation <ArrowRight size={16} aria-hidden="true" /></Link><br />
        <Link href="/tools/automation-roi-calculator" className="text-link">Automation ROI calculator <ArrowRight size={16} aria-hidden="true" /></Link>
      </aside>
    </section>
    <ProjectInquiryCTA />
  </PageLayout>;
}
