import type { AnalyticsPages } from "../analytics/contract";
import { corePages, productPath, products, showcasePath, showcases, solutionPath, solutions } from "./catalog";

export const analyticsPages: AnalyticsPages = {
  ...Object.fromEntries(corePages.map((path) => [path, { page_type: "corporate" }])),
  "/privacy": { page_type: "privacy" },
  "/contact": { page_type: "contact" },
  ...Object.fromEntries(solutions.map(({ slug }) =>
    [solutionPath(slug), { page_type: "solution", solution_name: slug }])),
  ...Object.fromEntries(products.map(({ slug, analyticsName }) =>
    [productPath(slug), { page_type: "product", product_name: analyticsName }])),
  ...Object.fromEntries(showcases.map(({ slug }) =>
    [showcasePath(slug), { page_type: "showcase", showcase_name: slug }])),
};
