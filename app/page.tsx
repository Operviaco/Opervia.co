import Link from "next/link";
import { ArrowDown, ArrowRight, ArrowUpRight } from "lucide-react";
import { Approach } from "../components/approach";
import { BusinessProblemSection } from "../components/business-problems";
import { ProductCard } from "../components/product-card";
import { ProductScreenshot } from "../components/product-screenshot";
import { ProjectInquiryCTA } from "../components/project-inquiry";
import { ToolCards } from "../components/tools/tool-cards";
import { tools } from "../lib/tools/catalog";
import { SolutionCards } from "../components/solution-card";
import { products, showcasePath, showcases } from "../lib/catalog";
import { site } from "../lib/site";
import { pageMetadata } from "../lib/seo";

export const metadata = pageMetadata({ title: site.category, description: site.description, path: "/" });

export default function Home() {
  const featured = products[0];
  return <main id="main" tabIndex={-1}>
    <section className="hero" aria-labelledby="hero-title">
      <div className="shell hero-inner">
        <div className="hero-copy">
          <p className="eyebrow">Independent Software Development</p>
          <h1 id="hero-title"><span>{site.taglineLines[0]}</span>{" "}<span>{site.taglineLines[1]}</span></h1>
          <p>{site.description}</p>
          <div className="actions">
            <a className="button button-primary" href="#products">Explore Our Work <ArrowDown size={17} aria-hidden="true" /></a>
            <Link className="button button-secondary" href="/contact">Discuss Your Project <ArrowUpRight size={16} aria-hidden="true" /></Link>
          </div>
        </div>
        <ProductScreenshot shot={featured.screenshot} feature />
      </div>
    </section>

    <BusinessProblemSection />

    <section className="section section-tint" id="solutions" aria-labelledby="solutions-title">
      <div className="shell">
        <div className="section-heading heading-with-link">
          <div><h2 id="solutions-title">Our solutions</h2><p>Custom development for the way your business runs today and the way it needs to work next.</p></div>
          <Link className="text-link" href="/solutions">View all solutions <ArrowRight size={17} aria-hidden="true" /></Link>
        </div>
        <SolutionCards />
      </div>
    </section>

    <section className="section" id="products" aria-labelledby="products-title">
      <div className="shell">
        <div className="section-heading heading-with-link">
          <div><p className="eyebrow">Products and Live Demos</p><h2 id="products-title">Explore our work</h2></div>
          <Link className="text-link" href="/showcase">Explore Live Demos <ArrowRight size={17} aria-hidden="true" /></Link>
        </div>
        <div className="stack-cards">{products.map((product) => <ProductCard key={product.slug} product={product} />)}</div>
        <Link className="text-link showcase-inline" href={showcasePath(showcases[0].slug)}>
          Follow the spreadsheet-to-quote workflow <ArrowRight size={17} aria-hidden="true" />
        </Link>
      </div>
    </section>

    <section className="section section-tint" id="free-tools" aria-labelledby="free-tools-title"><div className="shell">
      <div className="section-heading heading-with-link">
        <div><h2 id="free-tools-title">Free Business Tools</h2><p>Run the numbers on automation, project estimates, and employment costs.</p></div>
        <Link className="text-link" href="/tools">Explore All Free Tools <ArrowRight size={17} aria-hidden="true" /></Link>
      </div>
      <ToolCards tools={tools.filter((tool) => tool.featured)} />
    </div></section>

    <Approach />

    <section className="section" id="about" aria-labelledby="about-title">
      <div className="shell split-layout">
        <div className="section-heading">
          <p className="eyebrow">About Opervia</p>
          <h2 id="about-title">Practical software. Meaningful impact.</h2>
        </div>
        <div className="prose">
          <p>Opervia is an independent software development company. We build our own products and develop custom software that helps businesses simplify operations.</p>
          <Link className="text-link" href="/about">About Opervia <ArrowRight size={17} aria-hidden="true" /></Link>
        </div>
      </div>
    </section>

    <ProjectInquiryCTA />
  </main>;
}
