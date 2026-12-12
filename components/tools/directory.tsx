"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import type { ToolGroup } from "../../lib/tools/catalog";
import { ToolCards, type CardTool } from "./tool-cards";

export function ToolDirectory({ tools, groups }: { tools: readonly CardTool[]; groups: readonly ToolGroup[] }) {
  const [search, setSearch] = useState("");
  const [group, setGroup] = useState("All categories");
  const found = tools.filter((tool) => (group === "All categories" || tool.group === group)
    && search.trim().toLowerCase().split(/\s+/).every((part) => `${tool.title} ${tool.description} ${tool.group}`.toLowerCase().includes(part)));

  return <>
    <div className="tool-directory-filter">
      <label className="tool-field"><span>Search tools</span><div className="tool-search">
        <Search size={17} aria-hidden="true" />
        <input type="search" placeholder="Search by name or task" value={search} onChange={(event) => setSearch(event.target.value)} />
      </div></label>
      <div className="tool-field"><label htmlFor="tool-list-category">Category</label>
        <select id="tool-list-category" value={group} onChange={(event) => setGroup(event.target.value)}>
          <option>All categories</option>{groups.map((category) => <option key={category}>{category}</option>)}
        </select>
      </div>
    </div>
    <p className="tool-search-count" role="status">{found.length} {found.length === 1 ? "tool" : "tools"} found</p>
    {found.length > 0 ? <ToolCards tools={found} /> : <p>Try a different search or choose another category.</p>}
  </>;
}
