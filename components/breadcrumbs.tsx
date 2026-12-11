import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { site } from "../lib/site";
import { StructuredData } from "./structured-data";

export type BreadcrumbItem = { label: string; path: string };

export function Breadcrumbs({ items }: { items: readonly BreadcrumbItem[] }) {
  const trail = [{ label: "Home", path: "/" }, ...items];
  return <>
    <nav aria-label="Breadcrumb" className="breadcrumbs">
      <ol>
        {trail.map(({ label, path }, index) => {
          const active = index === trail.length - 1;
          return <li key={path}>
            {index > 0 && <ChevronRight size={13} aria-hidden="true" />}
            {active ? <span aria-current="page">{label}</span> : <Link href={path}>{label}</Link>}
          </li>;
        })}
      </ol>
    </nav>
    <StructuredData data={{
      "@context": "https://schema.org", "@type": "BreadcrumbList",
      itemListElement: trail.map(({ label, path }, index) => ({
        "@type": "ListItem", position: index + 1, name: label, item: new URL(path, site.url).href,
      })),
    }} />
  </>;
}
