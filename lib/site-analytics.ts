import { locales, tradePages, tradePath } from "./trade/routes";
import { toolPath, toolRegistry, toolSlugs } from "./tools/ids";
import type { AnalyticsPages } from "../analytics/contract";
import { corePages, productPath, products, showcasePath, showcases, solutionPath, solutions } from "./catalog";

export const analyticsPages: AnalyticsPages = {
  ...Object.fromEntries(corePages.map((path) => [path, { page_type: "corporate" }])),
  "/privacy": { page_type: "privacy" },
  ...Object.fromEntries(toolSlugs.map((slug) => [toolPath(slug), {
    page_type: "tool", tool_name: slug, tool_category: toolRegistry[slug],
  }])),
  ...Object.fromEntries(locales.flatMap((locale) => tradePages.map((page) => [
    tradePath(locale, page),
    { page_type: page === "contact" || page === "request-a-quote" ? "contact" : page === "privacy" ? "privacy" : "corporate" },
  ]))),
  "/audit": { page_type: "product" },
  "/pricing": { page_type: "corporate" },
  "/company": { page_type: "corporate" },
  "/early-access": { page_type: "corporate" },
  "/contact": { page_type: "contact" },
  ...Object.fromEntries(solutions.map(({ slug }) =>
    [solutionPath(slug), { page_type: "solution", solution_name: slug }])),
  ...Object.fromEntries(products.map(({ slug, analyticsName }) =>
    [productPath(slug), { page_type: "product", product_name: analyticsName }])),
  ...Object.fromEntries(showcases.map(({ slug }) =>
    [showcasePath(slug), { page_type: "showcase", showcase_name: slug }])),
};
