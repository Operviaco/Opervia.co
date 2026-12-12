import { toolPath, toolSlugs } from "./tools/ids";
import type { ProductName } from "../analytics/contract";
import {
  productSlugs, showcaseSlugs, solutionSlugs,
  type ProductSlug, type ShowcaseSlug, type SolutionSlug,
} from "./catalog-ids";

type Item = { title: string; description: string };
type Section = { title: string; text: string };
type Solution = Item & {
  slug: SolutionSlug;
  problem: string;
  capabilities: readonly string[];
  example: Section;
  discussion: string;
};

const solutionContent: Record<SolutionSlug, Omit<Solution, "slug">> = {
  "business-management": {
    title: "Business Management Systems",
    description: "Custom software for managing projects, inventory, employees, customers, assets, and day-to-day operations.",
    problem: "When the same job is recorded in several places, teams spend time checking which record is current. Work can stall when the next action or owner is unclear.",
    capabilities: ["Shared records for jobs, stock, assets, or customer requests", "Role-based views and permissions suited to each team's responsibilities", "Status changes, assignments, and summaries that show what needs attention"],
    example: { title: "Example workflow: manage orders and stock", text: "An order becomes a pick list, a stock movement, and an update for the team responsible for fulfillment. A shared record keeps quantities and order status visible at each step." },
    discussion: "Which records do you maintain today, and where does your team go to check their status?",
  },
  "workflow-automation": {
    title: "Workflow Automation",
    description: "Reduce repetitive administrative work and connect the steps that move information between people and systems.",
    problem: "When a routine request depends on someone copying details or chasing an approval, small exceptions can turn into delays. Clear rules and visible handoffs make the work easier to manage.",
    capabilities: ["Structured intake, routing, and approvals", "Validation and formatting before moving data between systems", "Exception queues where a person can review and correct an issue"],
    example: { title: "Example workflow: route internal requests", text: "A request arrives with the required fields, goes to the right approver, and creates a task for the next team. Items that need clarification stay visible in a review queue." },
    discussion: "Which task is repeated most often, and what decisions still need a person?",
  },
  "business-intelligence": {
    title: "Business Intelligence & Reporting",
    description: "Dashboards, reporting tools, and data visualizations that help teams understand their operations.",
    problem: "Reports lose value when they have to be assembled manually every week or when teams use different definitions for the same figure.",
    capabilities: ["Dashboards that explain current workload, activity, and exceptions", "Consistent definitions for business measures", "Repeatable reports with filters, drill-downs, or exports where needed"],
    example: { title: "Example workflow: review weekly operations", text: "A report combines inputs from several records, highlights overdue jobs, and preserves the underlying detail. Managers can identify which items need follow-up without recreating the summary." },
    discussion: "Which decisions does your team make from reports, and which data sources do those reports rely on?",
  },
  "custom-software": {
    title: "Custom Web Applications",
    description: "Purpose-built web software shaped around a specific business process, team, or service.",
    problem: "A process can outgrow a spreadsheet without fitting neatly into packaged software. A focused application can give each step a clear interface while honoring business-specific rules.",
    capabilities: ["Internal tools and customer-facing workflows", "Purpose-built editors, calculators, and document generation", "Imports, exports, and integrations where the source systems support them"],
    example: { title: "Example workflow: prepare a tailored quote", text: "An estimator imports costs, reviews pricing and margins, and exports a customer-facing document. Opervia Quote provides a working demonstration of this pattern." },
    discussion: "What must the application let people do, and what existing tools need to remain part of the process?",
  },
  "industry-specific": {
    title: "Industry-Specific Software",
    description: "Tailored software for the practical operating rules, terminology, and workflows of an individual industry.",
    problem: "General-purpose tools can leave teams translating everyday work into fields or steps that do not fit. The right design starts with how the work actually happens.",
    capabilities: ["Specialized records, forms, and calculation rules", "Interfaces that reflect job, field, or site conditions", "Reporting and handoff formats relevant to the operating process"],
    example: { title: "Example workflow: review field service work", text: "A service record could bring together site details, work completed, and the next review step. A discovery session would identify the information needed at each handoff." },
    discussion: "Which terms, decisions, or reporting rules are specific to how your industry operates?",
  },
};

export const solutions: readonly Solution[] = solutionSlugs.map((slug) => ({ slug, ...solutionContent[slug] }));

export type ProjectStatus = "Live Product" | "Live Demo" | "Prototype" | "Concept" | "Client Project";
export type Screenshot = { src: string; width: number; height: number; alt: string; caption: string };
export type Product = Item & {
  slug: ProductSlug;
  analyticsName: ProductName;
  status: ProjectStatus;
  tagline: string;
  url: string;
  demoUrl?: string;
  accessNote?: string;
  features: readonly string[];
  screenshot: Screenshot;
};

const productContent: Record<ProductSlug, Omit<Product, "slug">> = {
  "opervia-quote": {
    title: "Opervia Quote",
    analyticsName: "opervia_quote",
    status: "Live Demo",
    tagline: "Turn your spreadsheets into professional quotes.",
    description: "Transform spreadsheets into professional quotations, calculate project costs, and manage profit margins through a streamlined workflow.",
    url: "https://quote.opervia.co",
    demoUrl: "https://quote.opervia.co/app?sample=1",
    accessNote: "No account or credit card required.",
    features: ["Excel import and export", "Cost estimation", "Profit margin calculations", "Professional PDF generation", "Local-first data processing"],
    screenshot: {
      src: "/products/opervia-quote-workspace.webp", width: 1440, height: 840,
      alt: "Opervia Quote workspace with a sample project, editable cost items, and pricing and margin controls.",
      caption: "Opervia Quote workspace with sample project data",
    },
  },
};

export const products: readonly Product[] = productSlugs.map((slug) => ({ slug, ...productContent[slug] }));

type DemoRuntime = {
  launchUrl: string;
  sampleData: string;
  storage: string;
  scope: string;
};

export type ShowcaseEntry = Item & {
  slug: ShowcaseSlug;
  status: "Live Demo";
  category: string;
  problem: string;
  solution: string;
  features: readonly string[];
  screenshots: readonly Screenshot[];
  demo: DemoRuntime;
  industries: readonly string[];
  relatedSolutions: readonly SolutionSlug[];
  relatedProduct?: ProductSlug;
  walkthrough: readonly Section[];
};

const showcaseContent: Record<ShowcaseSlug, Omit<ShowcaseEntry, "slug">> = {
  "spreadsheet-to-quotation": {
    title: "From spreadsheet to customer quotation",
    description: "A working Opervia Quote walkthrough that takes a list of costs through pricing, margin review, and customer-ready export.",
    category: "Pricing and estimation",
    status: "Live Demo",
    problem: "Preparing each quote manually means moving numbers between cost sheets and customer documents. It is easy to miss a change or unintentionally include internal costs.",
    solution: "Opervia Quote keeps cost entry, pricing decisions, and document export in one browser-based workspace. Its customer documents exclude internal costs and margin details.",
    features: productContent["opervia-quote"].features,
    screenshots: [productContent["opervia-quote"].screenshot],
    demo: {
      launchUrl: "https://quote.opervia.co/app?sample=1",
      sampleData: "Start with a synthetic sample project or enter your own estimates.",
      storage: "Estimates and project data stay in your browser. Export a copy before clearing browser storage.",
      scope: "This demo runs in a single browser workspace. Team collaboration, account permissions, and durable shared storage are outside its scope.",
    },
    industries: ["Professional services", "Contracting", "Project-based operations"],
    relatedSolutions: ["custom-software", "workflow-automation", "business-intelligence"],
    relatedProduct: "opervia-quote",
    walkthrough: [
      { title: "Bring in costs", text: "Open the demo and start with the sample project, or import a spreadsheet and map the columns to the cost table." },
      { title: "Set a price", text: "Review quantities and unit costs, then compare margin, markup, or a fixed price. Discounts and taxes update the totals." },
      { title: "Check the customer document", text: "Preview the quote, export a PDF or customer workbook, and compare it with the separate internal cost workbook." },
    ],
  },
};

export const showcases: readonly ShowcaseEntry[] = showcaseSlugs.map((slug) => ({ slug, ...showcaseContent[slug] }));

export const solutionPath = (slug: SolutionSlug) => `/solutions/${slug}` as const;
export const productPath = (slug: ProductSlug) => `/products/${slug}` as const;
export const showcasePath = (slug: ShowcaseSlug) => `/showcase/${slug}` as const;

export const corePages = [
  "/", "/solutions", "/products", "/showcase", "/about", "/contact", "/privacy", "/terms", "/tools", "/resources",
] as const;
export const publicPaths = [
  ...corePages,
  ...toolSlugs.map(toolPath),
  ...solutions.map(({ slug }) => solutionPath(slug)),
  ...products.map(({ slug }) => productPath(slug)),
  ...showcases.map(({ slug }) => showcasePath(slug)),
];
