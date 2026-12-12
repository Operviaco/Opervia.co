import Link from "next/link";
import { ArrowUpRight, BriefcaseBusiness, ChartNoAxesCombined, Percent, Tag, Users } from "lucide-react";
import type { Tool } from "../../lib/tools/catalog";
import { toolPath } from "../../lib/tools/ids";

const icons = {
  "automation-roi-calculator": ChartNoAxesCombined, "job-cost-calculator": BriefcaseBusiness,
  "labor-cost-calculator": Users, "profit-margin-calculator": Percent, "markup-calculator": Tag,
};

export type CardTool = Pick<Tool, "slug" | "title" | "description" | "group">;

export function ToolCards({ tools }: { tools: readonly CardTool[] }) {
  return <ul className="tool-card-grid">
    {tools.map((tool) => {
      const Icon = icons[tool.slug];
      return <li className="tool-card" key={tool.slug}>
        <span className="icon-tile"><Icon size={21} aria-hidden="true" /></span>
        <p className="tool-card-category">{tool.group}</p>
        <h3><Link href={toolPath(tool.slug)}>{tool.title} <ArrowUpRight size={16} aria-hidden="true" /></Link></h3>
        <p>{tool.description}</p>
      </li>;
    })}
  </ul>;
}
