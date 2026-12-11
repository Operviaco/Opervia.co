import Link from "next/link";
import { CookieSettings, TrackedLink } from "../analytics/components";
import {
  ArrowDown, ArrowRight, ArrowUpRight, Calculator, ClipboardList, FileBarChart2,
  Layers3, Mail, MessageSquareText, RefreshCw, Workflow,
} from "lucide-react";
import { Products } from "../components/products";
import { SiteHeader } from "../components/site-header";
import { WorkspaceConcept } from "../components/workspace-concept";
import { Wordmark } from "../components/wordmark";
import { emailLink, navigation, site } from "../lib/site";

const solutions = [
  {
    title: "Business Process Automation",
    description: "Reduce repetitive data entry and follow-ups by automating routine tasks, approvals, and handoffs.",
    icon: Workflow,
  },
  {
    title: "Cost Estimation & Quoting",
    description: "Replace scattered spreadsheets with a consistent way to calculate costs, check margins, and prepare quotes.",
    icon: Calculator,
  },
  {
    title: "Document & Reporting Tools",
    description: "Spend less time gathering information and formatting documents with tools for repeatable, reliable reporting.",
    icon: FileBarChart2,
  },
  {
    title: "Operational Management",
    description: "See what’s in progress, who owns it, and what needs attention without chasing updates across multiple tools.",
    icon: Layers3,
  },
];

const approach = [
  {
    title: "Understand the Problem",
    description: "Map how work moves across your teams. Identify bottlenecks and decide which changes would save the most time or effort.",
    icon: MessageSquareText,
  },
  {
    title: "Build the Right Solution",
    description: "Build around the work people need to do. Keep the software easy to adopt and flexible enough to support changing processes.",
    icon: ClipboardList,
  },
  {
    title: "Continuously Improve",
    description: "Use feedback to refine workflows as teams grow, responsibilities shift, and operational needs change.",
    icon: RefreshCw,
  },
];

export default function Home() {
  return (
    <div id="top">
      <SiteHeader />
      <main id="main" tabIndex={-1}>
        <section aria-labelledby="hero-title" className="hero">
          <div className="shell hero-inner">
            <div className="hero-copy">
              <p className="eyebrow hero-eyebrow"><span /> BUSINESS SOFTWARE SOLUTIONS</p>
              <h1 id="hero-title"><span>{site.taglineLines[0]}</span> <span>{site.taglineLines[1]}</span></h1>
              <p>{site.description}</p>
              <div className="hero-actions">
                <a className="button button-primary" href="#solutions">Explore Solutions <ArrowRight aria-hidden="true" size={17} /></a>
                <a className="button button-secondary" href="#contact">Get in Touch</a>
              </div>
            </div>
            <WorkspaceConcept />
          </div>
        </section>

        <section aria-labelledby="solutions-title" className="section solutions-section" id="solutions" tabIndex={-1}>
          <div className="shell">
            <div className="section-heading">
              <p className="eyebrow">Solutions</p>
              <h2 id="solutions-title">Software that moves business forward.</h2>
              <p>We focus on four areas where software can reduce manual work and make complex workflows easier to manage.</p>
            </div>
            <div className="solutions-grid">
              {solutions.map(({ title, description, icon: Icon }) => (
                <article className="solution" key={title}>
                  <div className="icon-tile"><Icon aria-hidden="true" size={23} /></div>
                  <h3>{title}</h3>
                  <p>{description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section aria-labelledby="approach-title" className="section approach-section" id="approach" tabIndex={-1}>
          <div className="shell">
            <div className="section-heading">
              <p className="eyebrow">Our Approach</p>
              <h2 id="approach-title">Built around the way you work.</h2>
              <p>We start with how your teams work today and design for how that work may change as you grow.</p>
            </div>
            <ol className="approach-grid">
              {approach.map(({ title, description, icon: Icon }, index) => (
                <li key={title}>
                  <div className="approach-marker"><Icon aria-hidden="true" size={22} /><span>0{index + 1}</span></div>
                  <h3>{title}</h3>
                  <p>{description}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section aria-labelledby="about-title" className="section about-section" id="about" tabIndex={-1}>
          <div className="shell about-inner">
            <div className="section-heading">
              <p className="eyebrow">About Opervia</p>
              <h2 id="about-title">Practical software. Meaningful impact.</h2>
            </div>
            <div className="about-copy">
              <p>Opervia is an independent software brand focused on creating practical digital solutions for modern businesses. We believe software should simplify operations, eliminate unnecessary complexity, and deliver meaningful value.</p>
              <p>Our approach combines thoughtful design, reliable technology, and a deep focus on real business needs.</p>
              <a className="text-link" href="#contact">Tell us how you work <ArrowDown aria-hidden="true" size={16} /></a>
            </div>
          </div>
        </section>

        <Products />

        <section aria-labelledby="contact-title" className="section contact-section" id="contact" tabIndex={-1}>
          <div className="shell contact-inner">
            <div className="section-heading">
              <p className="eyebrow">Contact</p>
              <h2 id="contact-title">Let&apos;s simplify your business.</h2>
              <p>Have a business challenge or an idea for a better workflow? We&apos;d like to hear from you.</p>
            </div>
            <div className="contact-actions">
              <TrackedLink className="button button-light" href={emailLink} analyticsEvent="contact_click" parameters={{ cta_location: "contact_section" }}><Mail aria-hidden="true" size={18} /> Email Opervia <ArrowUpRight aria-hidden="true" size={17} /></TrackedLink>
              <TrackedLink className="contact-email" href={emailLink} analyticsEvent="contact_click" parameters={{ cta_location: "contact_section" }}>{site.email}</TrackedLink>
            </div>
          </div>
        </section>
      </main>
      <footer className="footer">
        <div className="shell">
          <div className="footer-main">
            <Wordmark />
            <nav aria-label="Footer">
              {navigation.map(({ label, href }) => <a href={href} key={href}>{label}</a>)}
            </nav>
            <TrackedLink href={emailLink} analyticsEvent="contact_click" parameters={{ cta_location: "footer" }}>{site.email}</TrackedLink>
          </div>
          <div className="footer-copyright footer-legal">
            <p>© {new Date().getUTCFullYear()} {site.name}. All rights reserved.</p>
            <nav aria-label="Privacy"><Link href="/privacy">Privacy and cookies</Link><CookieSettings /></nav>
          </div>
        </div>
      </footer>
    </div>
  );
}
