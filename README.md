# Opervia corporate website

Opervia is an independent software development company. The site presents custom development capabilities, products, and working software walkthroughs. Opervia Quote runs independently at [quote.opervia.co](https://quote.opervia.co).

## Run locally

Use Node.js 22 or 24 and npm.

```sh
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server. |
| `npm run lint` | Run ESLint with warnings treated as errors. |
| `npm run typecheck` | Generate Next.js route types and check TypeScript. |
| `npm run test:contact` | Test validation, rate limiting, bot protection, and email delivery handling with mocked providers. |
| `npm run test:tools` | Test calculator formulas, validation, formatting, exports, and tool events. |
| `npm run test:analytics` | Test the event contract, approved attribution, and consent rules. |
| `npm run build` | Create and validate the optimized production build. |
| `npm run start` | Serve the production build locally. |

## Public routes

| Route | Content |
| --- | --- |
| `/` | Company overview, business problems, solutions, featured product, and process. |
| `/solutions` | Solution index. |
| `/solutions/business-management`, `/solutions/workflow-automation`, `/solutions/business-intelligence`, `/solutions/custom-software`, `/solutions/industry-specific` | Development capabilities, example workflows, and related work. |
| `/products`, `/products/opervia-quote` | Product index and live demo details. |
| `/showcase`, `/showcase/spreadsheet-to-quotation` | Live Demos directory and the working Quote walkthrough. |
| `/tools` and `/tools/[slug]` | Free tools directory and five calculators. See [Free tools](FREE-TOOLS.md). |
| `/resources` | Business software project planning guide. |
| `/about`, `/contact`, `/privacy`, `/terms` | Company information, inquiry, privacy, and website terms. |

Homepage section anchors for solutions, products, approach, about, and contact still work. Unknown slugs return a 404. The Resources page includes an original planning guide. Add future resources when their content and routes are ready.

## Project structure

- `app/` contains the App Router pages, render-time metadata, sitemap, robots, social card, and consent-gated GTM fallback.
- `lib/catalog.ts` contains the solution, product, showcase, and resource catalogs. `lib/tools/` contains the published tool catalog, input definitions, and decimal calculations. `lib/catalog-ids.ts` defines approved slugs shared by routing and analytics.
- `lib/site.ts` supplies branding, primary navigation, and contact links. `lib/seo.ts` and `lib/site-analytics.ts` centralize metadata and the allowlisted analytics route map.
- `components/` contains the responsive shell, breadcrumb trail, reusable cards, screenshots, approach, and inquiry call to action.
- `analytics/` contains the existing consent model, GTM runtime, event definitions, privacy copy, and setup documentation.
- `public/` contains the brand symbol and genuine product media.

To publish a product or working demo, register its slug and complete content, add genuine screenshots, link it to relevant solutions, and verify its demo URL. Catalog-driven routes, metadata, and sitemap entries are generated on build. See [Live Demo architecture](LIVE-DEMOS.md).

## Contact

The contact page offers direct email to `arda@opervia.co` and a server-side form at `/api/contact`. Live delivery is gated by configuration and approval. See [contact setup](CONTACT-SETUP.md) for Resend, Turnstile, distributed rate limiting, and the no-send private preview.

## Environment variables

See [.env.example](.env.example). No secret is required to render the site.

| Key | Purpose |
| --- | --- |
| `NEXT_PUBLIC_GTM_ID` | Production container. `.env.production` supplies the approved `GTM-WJ5C96R2`. |
| `NEXT_PUBLIC_GTM_CAMPAIGNS` | Optional comma-separated campaign slugs approved for attribution. |
| `NEXT_PUBLIC_GTM_AD_TAGS_ENABLED` | Defaults off. Enable only after verifying actual advertising tags and their consent checks. |
| `GOOGLE_SITE_VERIFICATION` | Optional Search Console HTML meta-tag token for a URL-prefix property. Keep an existing verified property and method if already configured. |

## Vercel review and deployment

1. Use a GitHub review branch and a Vercel Preview deployment after review access has been arranged. Select the Next.js framework, Node.js 24.x, `npm ci` to install, and `npm run build` to build.
2. Verify catalog routes, the real Quote demo, desktop and mobile navigation, the email draft, metadata, and consent behavior. Review the updated analytics mapping with the site owner before approving production.
3. Release to the existing corporate Vercel project only after the redesign and analytics configuration are approved. The canonical origin remains `https://opervia.co`. The Quote deployment remains independent. Domain setup, when needed, is under Vercel **Settings → Domains**. Preserve current email-related DNS records.
4. In Search Console, verify the URL-prefix property through the configured ownership method and submit `https://opervia.co/sitemap.xml` after launch.

## Analytics

See the [Opervia analytics guide](analytics/README.md) for consent, event names, GTM configuration, and Google Tag Assistant checks.

See [GA4 manual configuration](analytics/GA4-SETUP.md) and [Search Console setup](SEARCH-CONSOLE.md) for the two-domain release procedure.

The [Phase 1 production readiness report](PRODUCTION-READINESS.md) lists the verified checks and approval gates.
