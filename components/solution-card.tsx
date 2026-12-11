import Link from "next/link";
import { ArrowUpRight, Boxes, ChartNoAxesCombined, CodeXml, Layers3, Workflow } from "lucide-react";
import { solutionPath, solutions } from "../lib/catalog";
import type { SolutionSlug } from "../lib/catalog-ids";

const icons = {
  "business-management": Boxes, "workflow-automation": Workflow, "business-intelligence": ChartNoAxesCombined,
  "custom-software": CodeXml, "industry-specific": Layers3,
};

export function SolutionCards({ selected }: { selected?: readonly SolutionSlug[] }) {
  const visible = selected ? solutions.filter(({ slug }) => selected.includes(slug)) : solutions;
  return <ul className="solution-grid">
    {visible.map(({ slug, title, description }) => {
      const Icon = icons[slug];
      return <li className="solution-card" key={slug}>
        <span className="icon-tile"><Icon size={21} aria-hidden="true" /></span>
        <h3><Link href={solutionPath(slug)}>{title}<ArrowUpRight size={15} aria-hidden="true" /></Link></h3>
        <p>{description}</p>
      </li>;
    })}
  </ul>;
}
