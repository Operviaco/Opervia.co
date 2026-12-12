# Opervia Free Business Tools

## Routes and formulas

| Route | Calculation basis |
| --- | --- |
| `/tools` | Featured and searchable tool directory, with category filters and related Opervia solutions. |
| `/tools/automation-roi-calculator` | Employees × weekly manual hours × automation rate gives recoverable weekly hours. Annual recovered hours × loaded hourly cost gives labor capacity value. First-year ROI is net economic benefit divided by first-year software cost. Payback uses the positive monthly benefit after recurring costs. The 36-month chart allocates working weeks evenly over the year and subtracts the implementation cost at month zero. |
| `/tools/job-cost-calculator` | Direct cost items + fixed or percentage overhead + contingency on the resulting subtotal. Selling price is cost divided by one minus the target margin, or cost multiplied by one plus the markup. The browser generates a local CSV with the line items and summary. |
| `/tools/labor-cost-calculator` | Annual pay + employer contributions + benefits + insurance + other costs. Hourly pay is annualized using weekly paid hours and working weeks. The effective hourly cost divides annual total by scheduled hours minus paid non-working hours. Contribution rates are supplied by the user. |
| `/tools/profit-margin-calculator` | Gross profit is selling price minus cost. Margin divides it by selling price and markup divides it by cost. Target selling price divides cost by one minus the target margin. |
| `/tools/markup-calculator` | Price from markup multiplies cost by one plus the markup. The reverse mode divides profit by cost to find the actual markup. Equivalent margin uses selling price as its denominator. |

The calculators use decimal arithmetic. Amounts share one currency, with no exchange-rate conversion. JPY has zero fractional digits and USD, EUR, GBP, CAD, and AUD have two. Target selling prices round up to the currency’s minor unit. Undefined ratios report “Not applicable.” The automation forecast describes labor capacity rather than promised cash savings. Currency preferences and input values stay in browser memory and reset when the page reloads.

## Verification

Run `npm run lint`, `npm run typecheck`, `npm run test:tools`, `npm run test:analytics`, and `npm run build`. To inspect the build locally, run `npm run start` and open `/tools`. The reviewed build passed all 13 tool tests and seven existing analytics tests.

Chromium checks covered all six new routes and six existing corporate routes, at widths of 320, 390, 768, and 1,024 pixels plus desktop screenshots. The checks included metadata, structured data, sitemap, automated accessibility scans on the calculator pages, keyboard chart control, reset, clipboard, CSV, consent rejection and acceptance, and analytics deduplication.

## SEO and analytics

The registry publishes canonical tool pages, sitemap entries, breadcrumb and WebApplication structured data, and server-rendered formulas, examples, and FAQs. Related calculators and Opervia solution or product pages are linked where applicable.

The current consent model and GTM container are reused. Only the fixed tool identifier and category are added to lifecycle events. CTA events also use fixed product or location labels. Keystrokes do not produce repeated events, and raw input, financial results, and CSV contents stay out of analytics. The GA4 event tags must be mapped in the existing GTM workspace to appear in reports. Live tracking remains disabled on the private preview origin. See [GA4 setup](analytics/GA4-SETUP.md).

## Source layout

- `app/tools/` contains the directory, calculator routes, metadata, and server-rendered explanations.
- `lib/tools/catalog.ts` and `ids.ts` register publishable tools and their supported analytics identifiers.
- `lib/tools/calculations.ts` and `forms.ts` handle financial math, validated inputs, formatting, and CSV data.
- `components/tools/` contains directory search, cards, calculator inputs, results, and charts.
- `app/page.tsx`, `app/globals.css`, `lib/catalog.ts`, `lib/site.ts`, and `lib/site-analytics.ts` connect the tools to the corporate experience.
- `package.json` and `package-lock.json` add the pinned Decimal.js dependency and the tool test command.
- `analytics/` preserves the analytics contract and consent safeguards. `tests/tools.test.mts` exercises formula, boundary, formatting, export, and privacy behavior.
