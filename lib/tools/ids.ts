export const toolRegistry = {
  "automation-roi-calculator": "calculator",
  "job-cost-calculator": "calculator",
  "labor-cost-calculator": "calculator",
  "profit-margin-calculator": "calculator",
  "markup-calculator": "calculator",
} as const;

export type ToolSlug = keyof typeof toolRegistry;
export const toolSlugs = Object.keys(toolRegistry) as ToolSlug[];
export const toolPath = (slug: ToolSlug) => `/tools/${slug}` as const;
