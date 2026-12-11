import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Approach } from "../../components/approach";
import { PageLayout } from "../../components/page-layout";
import { ProjectInquiryCTA } from "../../components/project-inquiry";
import { pageMetadata } from "../../lib/seo";

const info = {
  title: "About Opervia",
  description: "Opervia is an independent software development company that makes practical, reliable, and accessible business software.",
  path: "/about",
};

export const metadata = pageMetadata(info);

export default function AboutPage() {
  return <PageLayout trail={[{ label: "About", path: info.path }]} title={info.title} description={info.description}>
    <section className="section shell split-layout" aria-labelledby="about-company-title">
      <div className="section-heading"><h2 id="about-company-title">Better software. Simpler business.</h2></div>
      <div className="prose">
        <p>Business software should make work easier to understand and carry out. Opervia builds its own products and develops tailored systems for companies that want to simplify how information moves through their operations.</p>
        <p>We combine thoughtful design with technology suited to the work. We look for ways to reduce repetitive effort, make important information easier to find, and keep software usable as requirements change.</p>
        <Link className="text-link" href="/showcase">See our software in action <ArrowRight size={16} aria-hidden="true" /></Link>
      </div>
    </section>
    <Approach />
    <ProjectInquiryCTA />
  </PageLayout>;
}
