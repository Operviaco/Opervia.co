import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { products, showcasePath, type ShowcaseEntry } from "../lib/catalog";
import { TrackedLink } from "../analytics/components";
import { ProductScreenshot } from "./product-screenshot";

export function DemoLaunch({ entry }: { entry: ShowcaseEntry }) {
  const product = products.find(({ slug }) => slug === entry.relatedProduct);
  return <TrackedLink className="button button-primary" href={entry.demo.launchUrl}
    analyticsEvent="demo_click" parameters={{ cta_location: "showcase", showcase_name: entry.slug, product_name: product?.analyticsName }}>
    Open Live Demo <ArrowUpRight size={16} aria-hidden="true" />
  </TrackedLink>;
}

export function ShowcaseCard({ entry }: { entry: ShowcaseEntry }) {
  return <article className="showcase-card">
    <div className="product-copy">
      <div className="entry-meta"><span>{entry.category}</span><span className="status"><span aria-hidden="true" />{entry.status}</span></div>
      <h3>{entry.title}</h3>
      <p>{entry.description}</p>
      <div className="actions">
        <DemoLaunch entry={entry} />
        <Link className="text-link" href={showcasePath(entry.slug)}>Read the walkthrough <ArrowRight size={17} aria-hidden="true" /></Link>
      </div>
    </div>
    {entry.screenshots[0] && <ProductScreenshot shot={entry.screenshots[0]} />}
  </article>;
}
