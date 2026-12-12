import Decimal from "decimal.js";

const D = Decimal.clone({ precision: 48, rounding: Decimal.ROUND_HALF_UP });
export type Amount = Decimal;
export const decimal = (value: string | number) => new D(value);
const zero = decimal(0);
const hundred = decimal(100);
const percent = (value: Amount) => value.div(hundred);
const ratio = (numerator: Amount, denominator: Amount) =>
  denominator.isZero() ? null : numerator.div(denominator).times(100);

export const currencies = ["USD", "EUR", "GBP", "JPY", "CAD", "AUD"] as const;
export type Currency = typeof currencies[number];
const minorUnits = (currency: Currency) => currency === "JPY" ? 0 : 2;

export function roundMoney(value: Amount, currency: Currency, minimumPrice = false) {
  return value.toDecimalPlaces(minorUnits(currency), minimumPrice ? Decimal.ROUND_CEIL : Decimal.ROUND_HALF_UP);
}

const formatters = new Map<Currency, Intl.NumberFormat>();
export function formatMoney(value: Amount, currency: Currency) {
  let formatter = formatters.get(currency);
  if (!formatter) {
    formatter = new Intl.NumberFormat("en-US", { style: "currency", currency });
    formatters.set(currency, formatter);
  }
  const rounded = roundMoney(value, currency);
  const [whole, fraction] = rounded.abs().toFixed(minorUnits(currency)).split(".");
  const integer = BigInt(whole);
  const signed = rounded.isNegative() && !rounded.isZero() ? (integer === BigInt(0) ? -0 : -integer) : integer;
  return formatter.formatToParts(signed).map((part) => part.type === "fraction" ? fraction : part.value).join("");
}

const numberFormat = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 });
export function formatNumber(value: Amount) {
  const rounded = value.toDecimalPlaces(2);
  return numberFormat.format(rounded.isZero() ? 0 : rounded.toNumber());
}

type NumberRule = { max?: number; exclusiveMax?: boolean; whole?: boolean };
export function parseAmount(input: string, rule: NumberRule = {}) {
  const value = input.trim();
  const limit = rule.max ?? 1_000_000_000;
  if (value.length === 0) return { error: "Enter a value." } as const;
  if (value.length > 24 || !/^(?:\d+(?:\.\d{0,6})?|\.\d{1,6})$/.test(value)) {
    return { error: "Enter a nonnegative number with up to six decimal places." } as const;
  }
  const amount = decimal(value);
  if (rule.whole && !amount.isInteger()) return { error: "Enter a whole number." } as const;
  if (rule.exclusiveMax ? amount.gte(limit) : amount.gt(limit)) {
    return { error: `Enter a value ${rule.exclusiveMax ? "below" : "no greater than"} ${numberFormat.format(limit)}.` } as const;
  }
  return { amount } as const;
}

export function automationRoi(inputs: {
  employees: Amount; hours: Amount; hourlyCost: Amount; automation: Amount; weeks: Amount;
  implementation: Amount; monthlyCost: Amount;
}) {
  const weeklyHours = inputs.employees.times(inputs.hours).times(percent(inputs.automation));
  const annualHours = weeklyHours.times(inputs.weeks);
  const monthlyHours = annualHours.div(12);
  const annualValue = annualHours.times(inputs.hourlyCost);
  const firstYearCost = inputs.implementation.plus(inputs.monthlyCost.times(12));
  const firstYearNet = annualValue.minus(firstYearCost);
  const monthlyNet = annualValue.div(12).minus(inputs.monthlyCost);
  // Multiply before dividing to keep whole-year totals exact when monthly allocations repeat.
  const cumulative = Array.from({ length: 37 }, (_, month) =>
    annualValue.times(month).div(12).minus(inputs.monthlyCost.times(month)).minus(inputs.implementation));
  const paybackMonths = monthlyNet.gt(0) ? inputs.implementation.div(monthlyNet) : null;
  return {
    weeklyHours, monthlyHours, annualHours, annualValue, firstYearCost, firstYearNet, monthlyNet,
    roi: ratio(firstYearNet, firstYearCost), paybackMonths, threeYearNet: cumulative[36], cumulative,
  };
}

export type PricingMethod = "margin" | "markup";
export function priceSummary(cost: Amount, selling: Amount) {
  const profit = selling.minus(cost);
  return { selling, profit, margin: ratio(profit, selling), markup: ratio(profit, cost) };
}

export function targetPrice(cost: Amount, rate: Amount, method: PricingMethod, currency: Currency) {
  if (method === "margin" && rate.gte(100)) return null;
  const factor = percent(rate);
  const raw = method === "margin" ? cost.div(decimal(1).minus(factor)) : cost.times(decimal(1).plus(factor));
  return roundMoney(raw, currency, true);
}

export function jobCost(inputs: {
  lines: readonly Amount[]; overhead: Amount; overheadMode: "fixed" | "percent";
  contingency: Amount; pricing: PricingMethod; target: Amount; currency: Currency;
}) {
  const lines = inputs.lines.map((amount) => roundMoney(amount, inputs.currency));
  const direct = lines.reduce((total, line) => total.plus(line), zero);
  const overhead = roundMoney(inputs.overheadMode === "fixed"
    ? inputs.overhead : direct.times(percent(inputs.overhead)), inputs.currency);
  const contingency = roundMoney(direct.plus(overhead).times(percent(inputs.contingency)), inputs.currency);
  const total = direct.plus(overhead).plus(contingency);
  const selling = targetPrice(total, inputs.target, inputs.pricing, inputs.currency);
  return selling === null ? null : { lines, direct, overhead, contingency, total, ...priceSummary(total, selling) };
}

export function laborCost(inputs: {
  pay: Amount; payMode: "hourly" | "salary"; hours: Amount; weeks: Amount; nonWorking: Amount;
  contributions: Amount; benefits: Amount; insurance: Amount; other: Amount; currency: Currency;
}) {
  const scheduled = inputs.hours.times(inputs.weeks);
  if (inputs.nonWorking.gt(scheduled)) return null;
  const productive = scheduled.minus(inputs.nonWorking);
  const base = roundMoney(inputs.payMode === "hourly" ? inputs.pay.times(scheduled) : inputs.pay, inputs.currency);
  const payroll = roundMoney(base.times(percent(inputs.contributions)), inputs.currency);
  const benefits = roundMoney(inputs.benefits, inputs.currency);
  const insurance = roundMoney(inputs.insurance, inputs.currency);
  const other = roundMoney(inputs.other, inputs.currency);
  const additional = payroll.plus(benefits).plus(insurance).plus(other);
  const total = base.plus(additional);
  return { base, payroll, benefits, insurance, other, additional, total, productive,
    monthly: total.div(12), perHour: productive.isZero() ? null : total.div(productive) };
}
