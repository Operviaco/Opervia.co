import type { SolutionSlug } from "../catalog-ids";
import { toolSlugs, type ToolSlug } from "./ids";

export const toolGroups = ["Operations", "Project costing", "Workforce", "Pricing"] as const;
export type ToolGroup = typeof toolGroups[number];

export type Tool = {
  slug: ToolSlug;
  title: string;
  seoTitle: string;
  description: string;
  intro: string;
  group: ToolGroup;
  featured?: boolean;
  formulas: readonly { label: string; text: string }[];
  assumptions: string;
  example: string;
  faq: readonly { question: string; answer: string }[];
  related: readonly ToolSlug[];
  solution: SolutionSlug;
  cta: string;
  conversion: "project" | "solution" | "quote";
};

const catalog: Record<ToolSlug, Omit<Tool, "slug">> = {
  "automation-roi-calculator": {
    title: "Business Automation ROI Calculator",
    seoTitle: "Business Automation ROI and Cost Savings Calculator",
    description: "Estimate hours recovered, labor capacity value, first-year ROI, payback, and three-year benefit for a business automation project.",
    intro: "Estimate the time a workflow could recover and compare the value of that capacity with the cost of implementing and running the software.",
    group: "Operations", featured: true,
    formulas: [
      { label: "Weekly hours saved", text: "Employees × manual hours per employee × share of work automated" },
      { label: "Annual capacity value", text: "Weekly hours saved × working weeks × fully loaded hourly cost" },
      { label: "First-year ROI", text: "(Annual capacity value − first-year software costs) ÷ first-year software costs × 100" },
      { label: "Payback", text: "Implementation cost ÷ (annual capacity value ÷ 12 − monthly software and maintenance costs)" },
    ],
    assumptions: "The model spreads annual working weeks evenly over 12 months. It treats implementation costs as upfront and recurring software costs as year-round. The 36-month projection uses constant monthly value and costs and excludes financing, inflation, and discounting. Recovered labor capacity represents time available for other work. Actual cash savings depend on whether spending changes.",
    example: "Six employees spend four hours a week on a manual process. Automating half of that work recovers 12 hours per week. At $42 per hour over 48 working weeks, that represents $24,192 in annual labor capacity. With a $9,000 implementation and $300 in monthly costs, the estimated first-year economic benefit is $11,592.",
    faq: [
      { question: "What counts as a fully loaded hourly cost?", answer: "Start with wages, then include employer contributions, benefits, and other employment costs attributable to those hours. Use an average that reflects the employees involved." },
      { question: "Why is payback unavailable?", answer: "The model cannot recover the upfront cost if monthly software and maintenance costs meet or exceed the estimated monthly capacity value." },
      { question: "What if the software costs nothing?", answer: "The calculator still shows the net economic benefit. ROI requires a nonzero investment as its denominator." },
    ],
    related: ["labor-cost-calculator", "job-cost-calculator"], solution: "workflow-automation",
    cta: "Want to automate your business processes?", conversion: "project",
  },
  "job-cost-calculator": {
    title: "Job Cost Calculator",
    seoTitle: "Job Cost Calculator for Project Estimates and Pricing",
    description: "Build a project cost estimate from line items, overhead, and contingency. Calculate a selling price and download a local CSV breakdown.",
    intro: "Build an estimate from direct costs, add overhead and contingency, then see how a target margin or markup affects the selling price.",
    group: "Project costing", featured: true,
    formulas: [
      { label: "Direct costs", text: "Sum of cost items across materials, labor, equipment, subcontractors, transportation, and other costs" },
      { label: "Overhead and contingency", text: "Percentage overhead uses direct costs. Contingency uses direct costs plus overhead." },
      { label: "Selling price at target margin", text: "Total estimated cost ÷ (1 − margin rate)" },
      { label: "Selling price at target markup", text: "Total estimated cost × (1 + markup rate)" },
    ],
    assumptions: "Amounts are in one selected currency. Individual cost items, overhead, and contingency are rounded to the currency’s minor unit. The recommended price rounds up to that unit to preserve the pricing target. The estimate excludes sales tax.",
    example: "A job with $10,000 of direct cost, 10% overhead, and 5% contingency costs $11,550. A 25% target margin produces a $15,400 selling price. A 25% markup on the same cost produces $14,437.50.",
    faq: [
      { question: "What belongs in overhead?", answer: "Include a reasonable share of indirect expenses, such as coordination, facilities, and administration. Enter a fixed allocation if you already know the amount." },
      { question: "Should I add contingency before overhead?", answer: "This calculator adds it after overhead so that the reserve covers uncertainty in both direct and indirect costs." },
      { question: "Does the CSV include my details?", answer: "The CSV contains the item names, categories, amounts, and calculation summary shown in this calculator. Your browser creates it locally." },
    ],
    related: ["profit-margin-calculator", "markup-calculator", "labor-cost-calculator"], solution: "custom-software",
    cta: "Turn your project costs into a professional quotation.", conversion: "quote",
  },
  "labor-cost-calculator": {
    title: "Employee Labor Cost Calculator",
    seoTitle: "Employee Labor Cost and Effective Hourly Cost Calculator",
    description: "Calculate annual and monthly employment cost, including benefits and employer contributions, and find the effective hourly cost.",
    intro: "See what employment costs beyond a wage or salary, and account for paid time away from productive work.",
    group: "Workforce", featured: true,
    formulas: [
      { label: "Annual base pay", text: "Hourly wage × weekly paid hours × working weeks, or the annual salary entered" },
      { label: "Employer contributions", text: "Annual base pay × your employer contribution rate" },
      { label: "Total annual employment cost", text: "Base pay + employer contributions + benefits + insurance + other employment costs" },
      { label: "Effective cost per productive hour", text: "Annual employment cost ÷ (weekly paid hours × weeks − annual paid non-working hours)" },
    ],
    assumptions: "Working weeks and weekly hours define the paid schedule used by the model. Include paid time off in that schedule before subtracting it as paid non-working time. Enter benefits, insurance, and other costs as annual employer amounts. Use an effective contribution rate that accounts for any applicable caps. Use the result as a planning estimate and consult your payroll or tax adviser for jurisdiction-specific treatment.",
    example: "A $30 hourly wage at 40 hours a week and 50 weeks gives $60,000 in base pay. If annual employment costs total $72,000 and 160 of the 2,000 paid hours are non-working, the effective cost is $39.13 per productive hour.",
    faq: [
      { question: "What are paid non-working hours?", answer: "Typical examples include paid holidays, vacation, and other paid time away from productive work. Count those hours once." },
      { question: "Which employer contribution rate should I use?", answer: "Enter the effective rate for your business, based on the contributions you pay. Use annual expenses fields for costs you assess separately." },
      { question: "Can I compare employees with different schedules?", answer: "Yes. Use a separate calculation for each schedule and compare total employment cost alongside the effective hourly cost." },
    ],
    related: ["job-cost-calculator", "automation-roi-calculator"], solution: "business-management",
    cta: "Manage your workforce and business costs more efficiently.", conversion: "solution",
  },
  "profit-margin-calculator": {
    title: "Profit Margin Calculator",
    seoTitle: "Profit Margin Calculator and Target Selling Price",
    description: "Calculate gross profit, margin, and markup from cost and selling price, or find the price needed for a target profit margin.",
    intro: "Measure the share of a selling price you retain as gross profit, or work backward from a target margin to a required price.",
    group: "Pricing",
    formulas: [
      { label: "Gross profit", text: "Selling price − cost" },
      { label: "Gross profit margin", text: "Gross profit ÷ selling price × 100" },
      { label: "Markup", text: "Gross profit ÷ cost × 100" },
      { label: "Price for a target margin", text: "Cost ÷ (1 − target margin rate)" },
    ],
    assumptions: "Use comparable before-tax cost and selling prices in the same currency. Costs and actual selling prices use the currency’s minor unit. Target prices round up to preserve the requested margin. A target margin must be less than 100%.",
    example: "A product that costs $80 and sells for $100 earns $20 in gross profit. The gross margin is 20% of the selling price, and the markup is 25% of cost. To earn a 30% margin on the same cost, charge at least $114.29.",
    faq: [
      { question: "Can gross margin be negative?", answer: "Yes. A selling price below cost produces a gross loss and a negative margin whenever the selling price is above zero." },
      { question: "What happens if the selling price or cost is zero?", answer: "A selling price of zero makes margin undefined. A cost of zero makes markup undefined. Gross profit can still be calculated." },
      { question: "Which costs should I enter?", answer: "Use the cost of providing the item or service. To account for overhead and contingency in a full job, use the Job Cost Calculator first." },
    ],
    related: ["markup-calculator", "job-cost-calculator"], solution: "custom-software",
    cta: "Use your price in a professional quotation.", conversion: "quote",
  },
  "markup-calculator": {
    title: "Markup Calculator",
    seoTitle: "Markup Calculator for Selling Price and Profit Margin",
    description: "Use cost and a desired markup to calculate selling price, gross profit, and equivalent margin, or work backward from a known price.",
    intro: "Add a percentage to your cost to set a selling price, or compare an existing price with cost to find its markup.",
    group: "Pricing",
    formulas: [
      { label: "Selling price", text: "Cost × (1 + markup rate)" },
      { label: "Gross profit", text: "Selling price − cost" },
      { label: "Actual markup", text: "Gross profit ÷ cost × 100" },
      { label: "Equivalent gross margin", text: "Gross profit ÷ selling price × 100" },
    ],
    assumptions: "Use one currency and exclude sales taxes from both prices. The calculation rounds cost and any existing selling price to the currency’s minor unit. Recommended selling prices round up to preserve the requested markup.",
    example: "A part costs $120. Adding a 30% markup sets the selling price at $156 and creates $36 in gross profit. That profit is 23.08% of the selling price. Markup works well for cost-plus pricing when many items follow a common pricing rule.",
    faq: [
      { question: "When should I use markup?", answer: "Use markup when cost is your starting point and you want a consistent uplift across items or services. Use margin when the goal is a percentage of the selling price." },
      { question: "How do I calculate markup from an existing price?", answer: "Select the reverse calculation mode and enter both cost and selling price. The calculator divides gross profit by cost to find the markup." },
      { question: "Can markup be above 100%?", answer: "Yes. A 100% markup doubles the cost. An equivalent gross margin for that price is 50%." },
    ],
    related: ["profit-margin-calculator", "job-cost-calculator"], solution: "custom-software",
    cta: "Turn your selling price into a customer quote.", conversion: "quote",
  },
};

export const tools: readonly Tool[] = toolSlugs.map((slug) => ({ slug, ...catalog[slug] }));
