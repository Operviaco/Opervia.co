import {
  automationRoi, decimal, formatMoney, formatNumber, jobCost, laborCost, parseAmount,
  priceSummary, roundMoney, targetPrice, type Amount, type Currency,
} from "./calculations.ts";
import type { ToolSlug } from "./ids.ts";

export const costCategories = ["Materials", "Labor", "Equipment", "Subcontractors", "Transportation", "Other direct costs"] as const;
type CostCategory = typeof costCategories[number];
export type CostItem = { id: number; name: string; category: CostCategory; amount: string };
export type Draft = { values: Record<string, string>; items: CostItem[]; method: string; overheadMode: "fixed" | "percent" };

const initialValues: Record<ToolSlug, Record<string, string>> = {
  "automation-roi-calculator": { employees: "6", hours: "4", hourlyCost: "42", automation: "50", weeks: "48", implementation: "9000", monthlyCost: "300" },
  "job-cost-calculator": { overheadPercent: "10", overheadFixed: "0", contingency: "5", target: "25" },
  "labor-cost-calculator": { wage: "30", salary: "60000", hours: "40", weeks: "50", nonWorking: "160", contributions: "10", benefits: "3600", insurance: "1800", other: "600" },
  "profit-margin-calculator": { cost: "80", selling: "100", target: "30" },
  "markup-calculator": { cost: "120", selling: "156", target: "30" },
};
const defaultMethods: Record<ToolSlug, string> = {
  "automation-roi-calculator": "",
  "job-cost-calculator": "margin",
  "labor-cost-calculator": "hourly",
  "profit-margin-calculator": "actual",
  "markup-calculator": "target",
};

export function exampleDraft(slug: ToolSlug): Draft {
  return {
    values: { ...initialValues[slug] }, method: defaultMethods[slug], overheadMode: "percent",
    items: slug === "job-cost-calculator" ? costCategories.map((category, index) => ({
      id: index, category, name: category, amount: ["3600", "2800", "1200", "1400", "650", "350"][index],
    })) : [],
  };
}

export type Field = { name: string; label: string; suffix?: "currency" | "%" | "hours" | "weeks"; max?: number; exclusiveMax?: boolean; whole?: boolean };
export type FieldGroup = { title: string; fields: Field[] };
const money = (name: string, label: string): Field => ({ name, label, suffix: "currency" });
const rate = (name: string, label: string, max = 100, exclusiveMax = false): Field => ({ name, label, suffix: "%", max, exclusiveMax });
const hours = (name: string, label: string, max: number): Field => ({ name, label, suffix: "hours", max });
const weeks: Field = { name: "weeks", label: "Working weeks per year", suffix: "weeks", max: 53 };

export function fieldGroups(slug: ToolSlug, draft: Draft): FieldGroup[] {
  switch (slug) {
    case "automation-roi-calculator": return [
      { title: "Current work", fields: [
        { name: "employees", label: "Employees doing manual work", max: 1_000_000, whole: true },
        hours("hours", "Manual hours per employee per week", 168), money("hourlyCost", "Fully loaded hourly cost"), weeks,
      ] },
      { title: "Automation estimate", fields: [
        rate("automation", "Work that could be automated"), money("implementation", "One-time implementation cost"), money("monthlyCost", "Monthly software and maintenance"),
      ] },
    ];
    case "job-cost-calculator": return [{ title: "Overhead and pricing", fields: [
      draft.overheadMode === "fixed" ? money("overheadFixed", "Overhead") : rate("overheadPercent", "Overhead", 10_000),
      rate("contingency", "Contingency"), draft.method === "margin" ? rate("target", "Target profit margin", 100, true) : rate("target", "Target markup", 10_000),
    ] }];
    case "labor-cost-calculator": return [
      { title: "Compensation and schedule", fields: [
        draft.method === "salary" ? money("salary", "Annual salary") : money("wage", "Hourly wage"),
        hours("hours", "Weekly paid hours", 168), weeks, hours("nonWorking", "Annual paid non-working hours", 8904),
      ] },
      { title: "Additional employer costs", fields: [
        rate("contributions", "Employer payroll contributions", 10_000), money("benefits", "Annual benefits"),
        money("insurance", "Annual insurance"), money("other", "Other annual employment costs"),
      ] },
    ];
    case "profit-margin-calculator": return [{ title: "Pricing inputs", fields: [
      money("cost", "Cost"), draft.method === "actual" ? money("selling", "Selling price") : rate("target", "Target profit margin", 100, true),
    ] }];
    case "markup-calculator": return [{ title: "Pricing inputs", fields: [
      money("cost", "Cost"), draft.method === "actual" ? money("selling", "Selling price") : rate("target", "Desired markup", 10_000),
    ] }];
  }
}

export const methods: Partial<Record<ToolSlug, { label: string; options: readonly [string, string][] }>> = {
  "job-cost-calculator": { label: "Pricing method", options: [["margin", "Target margin"], ["markup", "Target markup"]] },
  "labor-cost-calculator": { label: "Pay basis", options: [["hourly", "Hourly wage"], ["salary", "Annual salary"]] },
  "profit-margin-calculator": { label: "Calculation mode", options: [["actual", "Actual margin"], ["target", "Target selling price"]] },
  "markup-calculator": { label: "Calculation mode", options: [["target", "Price from markup"], ["actual", "Markup from selling price"]] },
};

type MetricKind = "money" | "percent" | "hours" | "months";
export type Metric = { label: string; value: Amount | null; kind: MetricKind };
type Breakdown = { label: string; value: Amount };
export type ToolResult = {
  primary: Metric;
  metrics: Metric[];
  breakdown?: Breakdown[];
  costChart?: boolean;
  projection?: Amount[];
  warnings?: string[];
  csv?: string[][];
};
type Evaluation = { errors: Record<string, string>; result: ToolResult | null };
const metric = (label: string, value: Amount | null, kind: MetricKind = "money"): Metric => ({ label, value, kind });

export function displayMetric(item: Metric, currency: Currency) {
  if (item.value === null) return "Not applicable";
  if (item.kind === "money") return formatMoney(item.value, currency);
  const suffix = { percent: "%", hours: " hrs", months: " months" }[item.kind];
  return formatNumber(item.value) + suffix;
}

export function evaluate(slug: ToolSlug, draft: Draft, currency: Currency): Evaluation {
  const errors: Record<string, string> = {};
  const values: Record<string, Amount> = {};
  for (const field of fieldGroups(slug, draft).flatMap((group) => group.fields)) {
    const parsed = parseAmount(draft.values[field.name] ?? "", field);
    if (parsed.error) errors[field.name] = parsed.error;
    else values[field.name] = parsed.amount;
  }
  const lineAmounts = draft.items.map((item) => {
    const parsed = parseAmount(item.amount);
    if (parsed.error) errors[`item-${item.id}`] = parsed.error;
    return parsed.amount ?? decimal(0);
  });
  const done = (result: ToolResult | null): Evaluation => ({ errors, result });
  if (Object.keys(errors).length) return done(null);
  const { employees, hours, hourlyCost, automation, weeks, implementation, monthlyCost, overheadPercent, overheadFixed,
    contingency, target, wage, salary, nonWorking, contributions, benefits, insurance, other, cost, selling } = values;

  if (slug === "automation-roi-calculator") {
    const r = automationRoi({ employees, hours, hourlyCost, automation, weeks, implementation, monthlyCost });
    return done({
      primary: metric("First-year net estimated benefit", r.firstYearNet),
      metrics: [
        metric("Weekly hours potentially saved", r.weeklyHours, "hours"), metric("Monthly hours potentially saved", r.monthlyHours, "hours"),
        metric("Annual hours potentially saved", r.annualHours, "hours"), metric("Annual labor capacity value", r.annualValue),
        metric("First-year software costs", r.firstYearCost), metric("Estimated first-year ROI", r.roi, "percent"),
        metric("Estimated payback period", r.paybackMonths, "months"), metric("Three-year cumulative benefit", r.threeYearNet),
      ],
      projection: r.cumulative,
      warnings: [
        "Labor capacity is an economic estimate. Cash savings depend on whether spending changes.",
        ...(!r.monthlyNet.gt(0) ? ["Monthly capacity value does not exceed recurring costs. This scenario has no modeled payback."] : []),
        ...(r.roi === null ? ["ROI requires a nonzero first-year software cost."] : []),
      ],
    });
  }

  if (slug === "job-cost-calculator") {
    const r = jobCost({ lines: lineAmounts, overhead: draft.overheadMode === "fixed" ? overheadFixed : overheadPercent, overheadMode: draft.overheadMode, contingency,
      pricing: draft.method === "markup" ? "markup" : "margin", target, currency });
    if (!r) return done(null);
    const amounts = costCategories.map((label) => ({ label, value: draft.items.reduce((sum, item, index) =>
      item.category === label ? sum.plus(r.lines[index]) : sum, decimal(0)) }));
    const primary = metric("Recommended selling price", r.selling);
    const metrics = [
      metric("Total direct costs", r.direct), metric("Overhead costs", r.overhead),
      metric("Contingency amount", r.contingency), metric("Total estimated project cost", r.total),
      metric("Estimated gross profit", r.profit), metric("Estimated profit margin", r.margin, "percent"),
    ];
    const csv = [
      ["Item", "Category", `Amount (${currency})`],
      ...draft.items.map((item, index) => [item.name.trim() || item.category, item.category, r.lines[index].toFixed()]),
      ...[primary, ...metrics].map((item) => [item.label, item.kind === "percent" ? "%" : currency, item.value?.toFixed(2) ?? ""]),
    ];
    return done({ primary, metrics, costChart: true, breakdown: [...amounts, { label: "Overhead", value: r.overhead },
      { label: "Contingency", value: r.contingency }], csv,
      warnings: r.margin === null ? ["Margin is undefined when the selling price is zero."] : [] });
  }

  if (slug === "labor-cost-calculator") {
    const r = laborCost({ pay: draft.method === "salary" ? salary : wage, payMode: draft.method === "salary" ? "salary" : "hourly",
      hours, weeks, nonWorking, contributions, benefits, insurance, other, currency });
    if (!r) {
      errors.nonWorking = "Paid non-working hours cannot exceed the annual paid schedule.";
      return done(null);
    }
    return done({
      primary: metric("Effective cost per productive hour", r.perHour),
      metrics: [metric("Annual base compensation", r.base), metric("Annual additional employment costs", r.additional),
        metric("Total annual employment cost", r.total), metric("Average monthly employment cost", r.monthly),
        metric("Annual productive hours", r.productive, "hours")],
      costChart: true,
      breakdown: [{ label: "Base compensation", value: r.base }, { label: "Payroll contributions", value: r.payroll },
        { label: "Benefits", value: r.benefits }, { label: "Insurance", value: r.insurance }, { label: "Other costs", value: r.other }],
      warnings: r.perHour === null ? ["Effective hourly cost requires at least some productive working time."] : [],
    });
  }

  const marginTool = slug === "profit-margin-calculator";
  const costBasis = roundMoney(cost, currency);
  const targetMode = draft.method === "target";
  const price = targetMode ? targetPrice(costBasis, target, marginTool ? "margin" : "markup", currency) : roundMoney(selling, currency);
  if (price === null) return done(null);
  const result = priceSummary(costBasis, price);
  const grossMargin = metric(marginTool ? "Gross profit margin" : "Equivalent profit margin", result.margin, "percent");
  const markup = metric("Markup percentage", result.markup, "percent");
  const sellingMetric = metric(targetMode && marginTool ? "Required selling price" : "Selling price", result.selling);
  return done({
    primary: targetMode ? sellingMetric : marginTool ? grossMargin : markup,
    metrics: [
      metric("Gross profit", result.profit),
      ...(targetMode ? [grossMargin, markup] : [sellingMetric, marginTool ? markup : grossMargin]),
    ],
    breakdown: [{ label: "Cost basis", value: costBasis }, { label: "Selling price", value: result.selling }],
    warnings: [
      ...(targetMode && costBasis.isZero() ? ["A percentage applied to a zero cost basis cannot establish a positive recommended price. Enter an actual selling price to measure profit."] : []),
      ...(result.margin === null ? ["Margin is undefined when the selling price is zero."] : []),
      ...(result.markup === null ? ["Markup is undefined when cost is zero."] : []),
    ],
  });
}

export function toCsv(rows: readonly (readonly string[])[]) {
  return rows.map((row) => row.map((value) => {
    // Protect spreadsheet users from filenames or line labels interpreted as formulas.
    const safe = /^[\s\uFEFF]*[=+@-]/u.test(value) || /^[\t\r\n]/.test(value) ? "'" + value : value;
    return `"${safe.replaceAll('"', '""')}"`;
  }).join(",")).join("\r\n") + "\r\n";
}
