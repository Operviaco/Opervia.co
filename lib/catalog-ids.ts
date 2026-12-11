export const solutionSlugs = [
  "business-management", "workflow-automation", "business-intelligence", "custom-software", "industry-specific",
] as const;

export const productSlugs = ["opervia-quote"] as const;
export const showcaseSlugs = ["spreadsheet-to-quotation"] as const;

export type SolutionSlug = (typeof solutionSlugs)[number];
export type ProductSlug = (typeof productSlugs)[number];
export type ShowcaseSlug = (typeof showcaseSlugs)[number];
