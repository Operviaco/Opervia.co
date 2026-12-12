import { toolRegistry, toolSlugs, type ToolSlug } from "../lib/tools/ids.ts";
import { showcaseSlugs, solutionSlugs, type ShowcaseSlug, type SolutionSlug } from "../lib/catalog-ids.ts";

export const consentCookie = "opervia_consent";
export const attributionCookie = "opervia_attribution";
export const consentEvent = "opervia:consent";
export const preferencesEvent = "opervia:preferences";

export type Consent = Readonly<{ analytics: boolean; ads: boolean; personalization: boolean }>;
export const denied: Consent = { analytics: false, ads: false, personalization: false };
export const accepted: Consent = { analytics: true, ads: true, personalization: true };

export function encodeConsent(choice: Consent) {
  return `v1.${+choice.analytics}${+choice.ads}${+(choice.ads && choice.personalization)}`;
}

export function parseConsent(value?: string | null): Consent | null {
  const match = /^v1\.([01])([01])([01])$/.exec(value ?? "");
  if (!match || (match[2] === "0" && match[3] === "1")) return null;
  return { analytics: match[1] === "1", ads: match[2] === "1", personalization: match[3] === "1" };
}

export function consentSignals(choice: Consent) {
  return {
    analytics_storage: choice.analytics ? "granted" : "denied",
    ad_storage: choice.ads ? "granted" : "denied",
    ad_user_data: choice.ads ? "granted" : "denied",
    ad_personalization: choice.ads && choice.personalization ? "granted" : "denied",
  } as const;
}

export function gtmContainer(id: string | undefined, nodeEnv: string | undefined, deploymentEnv?: string) {
  return nodeEnv === "production" && (!deploymentEnv || deploymentEnv === "production") && /^GTM-[A-Z0-9]+$/.test(id ?? "")
    ? id : undefined;
}

export function firstPartyDomain(hostname: string) {
  const host = hostname.toLowerCase().replace(/\.$/, "");
  return host === "opervia.co" || host.endsWith(".opervia.co") ? "opervia.co" : undefined;
}

export function cookieValue(header: string, name: string) {
  return header.split(/;\s*/).find((part) => part.startsWith(name + "="))?.slice(name.length + 1);
}

export const pageTypes = ["corporate", "product", "workspace", "privacy", "tool", "templates", "solution", "showcase", "contact"] as const;
export type PageType = typeof pageTypes[number];
export type PageDefinition = Readonly<{ page_type: PageType; product_name?: ProductName; solution_name?: SolutionSlug; showcase_name?: ShowcaseSlug; tool_name?: ToolSlug; tool_category?: ToolCategory }>;
export type AnalyticsPages = Readonly<Record<string, PageDefinition>>;

const values = {
  product_name: ["opervia_quote"],
  solution_name: solutionSlugs,
  showcase_name: showcaseSlugs,
  tool_category: ["calculator", "utility", "converter"],
  template_type: ["cost_items_xlsx", "sample_quote_xlsx", "sample_quote_pdf"],
  cta_location: ["products", "header", "hero", "footer", "final_cta", "contact_section", "privacy", "examples", "import_dialog", "help_dialog", "export_dialog", "workspace", "saved_quotations", "showcase", "contact_page", "tool_cta"],
  creation_method: ["new", "duplicate"],
  import_format: ["xlsx", "csv"],
  export_type: ["customer", "internal"],
} as const;
export type ProductName = typeof values.product_name[number];
type ToolCategory = typeof values.tool_category[number];

type PayloadFields = { [Key in keyof typeof values]: typeof values[Key][number] } & { tool_name: ToolSlug };
type ProductField = Pick<PayloadFields, "product_name">;
type ShowcaseField = Pick<PayloadFields, "showcase_name">;
type Location = Pick<PayloadFields, "cta_location">;
type ToolField = Pick<PayloadFields, "tool_name" | "tool_category">;
export type EventPayloads = {
  product_view: ProductField;
  solution_view: Pick<PayloadFields, "solution_name">;
  showcase_view: Pick<PayloadFields, "showcase_name">;
  project_inquiry_started: Location;
  project_inquiry_submitted: Location;
  demo_click: Location & Partial<ProductField & ShowcaseField & ToolField> & (ProductField | ShowcaseField);
  demo_started: ProductField;
  tool_view: ToolField;
  tool_started: ToolField;
  tool_completed: ToolField;
  template_downloaded: Partial<ProductField> & Location & Pick<PayloadFields, "template_type">;
  quotation_created: ProductField & Location & Pick<PayloadFields, "creation_method">;
  excel_import_completed: ProductField & Location & Pick<PayloadFields, "import_format">;
  excel_exported: ProductField & Location & Pick<PayloadFields, "export_type">;
  pdf_exported: ProductField & Location;
  feedback_clicked: ProductField & Location;
  purchase_interest_clicked: ProductField & Location;
  contact_click: Location & Partial<ProductField & ToolField>;
};
export type EventName = keyof EventPayloads;
const fields = {
  product_view: ["product_name"],
  solution_view: ["solution_name"],
  showcase_view: ["showcase_name"],
  project_inquiry_started: ["cta_location"],
  project_inquiry_submitted: ["cta_location"],
  demo_click: ["cta_location"],
  demo_started: ["product_name"],
  tool_view: ["tool_name", "tool_category"],
  tool_started: ["tool_name", "tool_category"],
  tool_completed: ["tool_name", "tool_category"],
  template_downloaded: ["template_type", "cta_location"],
  quotation_created: ["product_name", "creation_method", "cta_location"],
  excel_import_completed: ["product_name", "import_format", "cta_location"],
  excel_exported: ["product_name", "export_type", "cta_location"],
  pdf_exported: ["product_name", "cta_location"],
  feedback_clicked: ["product_name", "cta_location"],
  purchase_interest_clicked: ["product_name", "cta_location"],
  contact_click: ["cta_location"],
} as const satisfies Record<EventName, readonly (keyof PayloadFields)[]>;

const adEvents = new Set<EventName>(["demo_click", "demo_started", "purchase_interest_clicked", "contact_click"]);

export function eventAllowed(event: EventName, choice: Consent) {
  return choice.analytics || (choice.ads && adEvents.has(event));
}

export function cleanEvent(event: EventName, input: unknown) {
  if (!Object.hasOwn(fields, event) || !input || typeof input !== "object") return null;
  const data = input as Record<string, unknown>;
  const result: Partial<Record<keyof PayloadFields, string>> = {};
  for (const field of fields[event]) {
    const value = data[field];
    const allowed: readonly string[] = field === "tool_name" ? toolSlugs : values[field];
    if (typeof value !== "string" || !allowed.includes(value)) return null;
    result[field] = value;
  }
  if ((event === "contact_click" || event === "template_downloaded") && typeof data.product_name === "string" && (values.product_name as readonly string[]).includes(data.product_name)) {
    result.product_name = data.product_name;
  }
  if (event === "demo_click") {
    if (data.product_name === "opervia_quote") result.product_name = data.product_name;
    if (typeof data.showcase_name === "string" && (showcaseSlugs as readonly string[]).includes(data.showcase_name)) {
      result.showcase_name = data.showcase_name;
    }
    if (!result.product_name && !result.showcase_name) return null;
  }
  if ((event === "demo_click" || event === "contact_click") && result.cta_location === "tool_cta"
    && typeof data.tool_name === "string" && Object.hasOwn(toolRegistry, data.tool_name)
    && toolRegistry[data.tool_name as ToolSlug] === data.tool_category) {
    result.tool_name = data.tool_name;
    result.tool_category = toolRegistry[data.tool_name as ToolSlug];
  }
  if (result.tool_name && toolRegistry[result.tool_name as ToolSlug] !== result.tool_category) return null;
  return result;
}

const source = ["google", "bing", "linkedin", "newsletter", "partner", "github", "product_hunt", "youtube", "x"] as const;
const medium = ["cpc", "ppc", "paid", "paid_social", "social", "organic", "email", "referral", "display"] as const;
export type Attribution = Partial<Record<"utm_source" | "utm_medium" | "utm_campaign", string>>;

export function approvedCampaigns(config: string) {
  return new Set(config.split(",").map((value) => value.trim().toLowerCase()).filter((value) => /^[a-z][a-z0-9_-]{2,63}$/.test(value)));
}

export function cleanAttribution(params: URLSearchParams, campaigns: ReadonlySet<string>): Attribution {
  const allowed = { utm_source: new Set<string>(source), utm_medium: new Set<string>(medium), utm_campaign: campaigns };
  const sanitized: Attribution = {};
  for (const key of Object.keys(allowed) as (keyof Attribution)[]) {
    const entries = params.getAll(key);
    const value = entries[0]?.toLowerCase();
    if (entries.length === 1 && value && allowed[key].has(value)) sanitized[key] = value;
  }
  return sanitized;
}

export const eventFieldDefaults = {
  product_name: null, solution_name: null, showcase_name: null, tool_name: null, tool_category: null, template_type: null, cta_location: null,
  creation_method: null, import_format: null, export_type: null,
  utm_source: null, utm_medium: null, utm_campaign: null,
} as const;
