import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { showcasePath, type ShowcaseEntry } from "../lib/catalog";
import { ProductScreenshot } from "./product-screenshot";

export function ShowcaseCard({ entry }: { entry: ShowcaseEntry }) {
  return <article className="showcase-card">
    <div className="product-copy">
      <div className="entry-meta"><span>{entry.category}</span><span className="status"><span aria-hidden="true" />{entry.status}</span></div>
      <h3>{entry.title}</h3>
      <p>{entry.description}</p>
      <Link className="text-link" href={showcasePath(entry.slug)}>Read the walkthrough <ArrowRight size={17} aria-hidden="true" /></Link>
    </div>
    {entry.screenshots[0] && <ProductScreenshot shot={entry.screenshots[0]} />}
  </article>;
}
