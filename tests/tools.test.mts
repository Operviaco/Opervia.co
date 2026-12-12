import assert from "node:assert/strict";
import test from "node:test";
import {
  automationRoi, currencies, decimal, formatMoney, formatNumber, jobCost, laborCost, parseAmount,
  priceSummary, roundMoney, targetPrice, type Currency,
} from "../lib/tools/calculations.ts";
import { evaluate, exampleDraft, toCsv } from "../lib/tools/forms.ts";
import { toolSlugs } from "../lib/tools/ids.ts";
import { cleanEvent, denied, eventAllowed } from "../analytics/contract.ts";

const roiInput = {
  employees: decimal(6), hours: decimal(4), hourlyCost: decimal(42), automation: decimal(50),
  weeks: decimal(48), implementation: decimal(9000), monthlyCost: decimal(300),
};
const laborInput = {
  pay: decimal(30), payMode: "hourly", hours: decimal(40), weeks: decimal(50), nonWorking: decimal(160),
  contributions: decimal(10), benefits: decimal(3600), insurance: decimal(1800), other: decimal(600), currency: "USD",
} as const;
const jobInput = {
  lines: [decimal(6000), decimal(4000)], overhead: decimal(10), overheadMode: "percent",
  contingency: decimal(5), pricing: "margin", target: decimal(25), currency: "USD",
} as const;

test("automation ROI separates capacity, software costs, first-year net, and payback", () => {
  const r = automationRoi(roiInput);
  assert.deepEqual([r.weeklyHours, r.monthlyHours, r.annualHours, r.annualValue, r.firstYearCost, r.firstYearNet,
    r.threeYearNet, r.cumulative[0], r.cumulative[12]].map(String),
  ["12", "48", "576", "24192", "12600", "11592", "52776", "-9000", "11592"]);
  assert.equal(r.cumulative.length, 37);
  assert.equal(r.paybackMonths?.toFixed(2), "5.24");
  assert.equal(r.roi?.toFixed(2), "92.00");
});

test("automation ROI handles recurring break-even, recurring losses, and free software", () => {
  assert.equal(automationRoi({ ...roiInput, monthlyCost: decimal(2016) }).paybackMonths, null);
  const loss = automationRoi({ ...roiInput, monthlyCost: decimal(2200) });
  assert.equal(loss.firstYearNet.toString(), "-11208");
  assert.equal(loss.paybackMonths, null);
  const free = automationRoi({ ...roiInput, implementation: decimal(0), monthlyCost: decimal(0) });
  assert.equal(free.roi, null);
  assert.equal(free.paybackMonths?.toString(), "0");
});

test("job costing reconciles direct costs, overhead, contingency, and margin pricing", () => {
  const result = jobCost(jobInput);
  assert.deepEqual([result?.direct, result?.overhead, result?.contingency, result?.total,
    result?.selling, result?.profit, result?.margin].map(String),
  ["10000", "1000", "550", "11550", "15400", "3850", "25"]);
});

test("job costing supports fixed overhead, markup, and an empty zero-cost estimate", () => {
  const result = jobCost({ ...jobInput, overheadMode: "fixed", overhead: decimal(1000), pricing: "markup" });
  assert.equal(result?.selling.toString(), "14437.5");
  assert.equal(result?.margin?.toString(), "20");
  const empty = jobCost({ ...jobInput, lines: [], overhead: decimal(0) });
  assert.equal(empty?.selling.toString(), "0");
  assert.equal(empty?.margin, null);
});

test("labor cost reconciles hourly and salary pay and annual and monthly estimates", () => {
  const hourly = laborCost(laborInput);
  const annual = laborCost({ ...laborInput, pay: decimal(60000), payMode: "salary" });
  assert.deepEqual(annual, hourly);
  assert.deepEqual([hourly?.base, hourly?.additional, hourly?.total, hourly?.monthly, hourly?.productive].map(String),
    ["60000", "12000", "72000", "6000", "1840"]);
  assert.equal(hourly?.perHour?.toFixed(2), "39.13");
});

test("labor cost rejects excess paid non-working hours and handles zero productive hours", () => {
  assert.equal(laborCost({ ...laborInput, nonWorking: decimal(2001) }), null);
  assert.equal(laborCost({ ...laborInput, nonWorking: decimal(2000) })?.perHour, null);
});

test("margin and markup use different denominators and can represent losses", () => {
  const r = priceSummary(decimal(80), decimal(100));
  assert.deepEqual([r.profit, r.margin, r.markup].map(String), ["20", "20", "25"]);
  const loss = priceSummary(decimal(120), decimal(100));
  assert.equal(loss.margin?.toString(), "-20");
  assert.equal(priceSummary(decimal(1), decimal(0)).margin, null);
  assert.equal(priceSummary(decimal(0), decimal(1)).markup, null);
});

test("target prices round upward in currency minor units and reject 100 percent margins", () => {
  assert.equal(targetPrice(decimal(80), decimal(30), "margin", "USD")?.toString(), "114.29");
  assert.equal(targetPrice(decimal(80), decimal(30), "margin", "JPY")?.toString(), "115");
  assert.equal(targetPrice(decimal(120), decimal(30), "markup", "USD")?.toString(), "156");
  assert.equal(targetPrice(decimal(80), decimal(100), "margin", "USD"), null);
  assert.equal(roundMoney(decimal("0.105"), "USD").toString(), "0.11");
  assert.equal(decimal("0.1").plus("0.2").toString(), "0.3");
});

test("formats all six currencies without conversion and keeps large values precise", () => {
  const expected: Record<Currency, string> = { USD: "$1,234.50", EUR: "€1,234.50", GBP: "£1,234.50", JPY: "¥1,235", CAD: "CA$1,234.50", AUD: "A$1,234.50" };
  for (const currency of currencies) assert.equal(formatMoney(decimal("1234.50"), currency), expected[currency]);
  assert.equal(formatMoney(decimal("-0.91"), "USD"), "-$0.91");
  assert.equal(formatMoney(decimal("98765432198765432.56"), "USD"), "$98,765,432,198,765,432.56");
  assert.equal(formatNumber(decimal("0.105")), "0.11");
});

test("input validation rejects malformed, non-finite, negative, and out-of-range values", () => {
  for (const raw of ["", "  ", "1e9", "-2", "Infinity", "NaN", "1.0000009", "1,000", "2000000000"]) assert.ok(parseAmount(raw).error, raw);
  assert.ok(parseAmount("2.5", { whole: true }).error);
  assert.ok(parseAmount("100", { max: 100, exclusiveMax: true }).error);
  assert.equal(parseAmount(".5").amount?.toString(), "0.5");
  assert.equal(parseAmount("0").amount?.toString(), "0");
});

test("all five examples start valid and conditional inputs are validated only when active", () => {
  for (const slug of toolSlugs) assert.ok(evaluate(slug, exampleDraft(slug), "USD").result, slug);
  const draft = exampleDraft("profit-margin-calculator");
  draft.values.target = "100";
  assert.ok(evaluate("profit-margin-calculator", draft, "USD").result);
  draft.method = "target";
  assert.ok(evaluate("profit-margin-calculator", draft, "USD").errors.target);
  const load = exampleDraft("labor-cost-calculator");
  load.values.nonWorking = "4000";
  assert.ok(evaluate("labor-cost-calculator", load, "USD").errors.nonWorking);
});

test("job CSV protects spreadsheet formula prefixes and escapes quoted item names", () => {
  assert.equal(toCsv([["=1+1", 'A "name"', "10.20"], [" \t@foo", "x,y"]]),
    "\"'=1+1\",\"A \"\"name\"\"\",\"10.20\"\r\n\"' \t@foo\",\"x,y\"\r\n");
});

test("tool analytics accept catalog identifiers only and never forward financial input", () => {
  const tool = { tool_name: "job-cost-calculator", tool_category: "calculator" };
  for (const name of ["tool_view", "tool_started", "tool_completed"] as const) {
    assert.deepEqual(cleanEvent(name, { ...tool, salary: "75000", results: 9, email: "private@example.test" }), tool);
    assert.equal(cleanEvent(name, { ...tool, tool_category: "converter" }), null);
    assert.equal(cleanEvent(name, { ...tool, tool_name: "nonexistent-calculator" }), null);
    assert.equal(eventAllowed(name, denied), false);
    assert.equal(eventAllowed(name, { ...denied, ads: true }), false);
  }
  assert.deepEqual(cleanEvent("demo_click", { ...tool, cta_location: "tool_cta", product_name: "opervia_quote", jobCost: 1200 }),
    { ...tool, cta_location: "tool_cta", product_name: "opervia_quote" });
});
