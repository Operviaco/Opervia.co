# Opervia Phase 1 production readiness

Audit date: December 11, 2026. The reviewed repository changes are awaiting approval. No deployment, GTM publication, property creation, or Vercel or DNS setting change was performed during this audit.

## Completed

| Area | Corporate site | Opervia Quote |
| --- | --- | --- |
| Live domains | `opervia.co` responds over HTTPS. HTTP and `www.opervia.co` permanently redirect to the canonical origin. The current production site still serves the earlier corporate version. | `quote.opervia.co` responds over HTTPS and directs HTTP to HTTPS. The existing live demo opens. |
| Indexability | The reviewed build has 15 public routes with distinct titles, descriptions, canonical URLs, and Open Graph data. Its sitemap includes only the published catalog and legal routes. | The sitemap includes the landing and privacy pages. The workspace at `/app` remains reachable and is excluded from indexing via both its robots meta tag and HTTP response header. It is outside the sitemap and can be crawled to read the directive. |
| Structured data | Organization, BreadcrumbList, Service, and WebApplication JSON-LD are scoped to the relevant pages. | The landing page identifies the Opervia Organization and Quote WebApplication. |
| Duplicate hosts and errors | Reviewed builds emit noindex headers for `.vercel.app` hosts. Unknown routes return a branded 404 without a homepage canonical. Both builds have a user-facing error boundary. | Same. The workspace has its own title, description, canonical, and social URL. |
| Security headers | Both builds set MIME sniffing protection, a permissions policy, same-origin framing protection, and a focused Content Security Policy covering framing, base URLs, and objects. The consent fallback retains a no-referrer policy. Both live canonical hosts already use Vercel HSTS. | Same. Spreadsheet import, quotation edits, downloads, and backups remain browser-local. |
| Navigation and contact | Tested 15 routes, header and footer navigation, keyboard menu, section links, desktop and mobile layouts, and the email draft and fallback address. Both contact links target `arda@opervia.co`. | Verified product navigation, live sample project links, privacy and feedback links, and the workspace at widths from 320 to 1440 pixels. Fixed the marketing header overflow at 320 pixels. |
| Contact delivery | The inquiry link opens a prefilled draft. Public DNS includes a mail exchanger. The application records a draft-link click only and does not verify sending or mailbox receipt. | Feedback and support use email links. |
| Build and dependencies | Lint, TypeScript, seven analytics tests, and the production build passed on Node.js 24.22.3. The production dependency audit reported zero advisories. | Lint, TypeScript, 26 automated tests, seven browser workflow tests, and the production build passed. The production dependency audit reported zero advisories. |

## Mobile performance

Measured three fresh Chromium loads per page against the reviewed production builds. Each run used a 390 × 844 viewport, 150 ms simulated latency, 1.6 Mbps download, and 4× CPU slowdown. Values are medians. These are local lab results. Field Core Web Vitals remain to be verified in Search Console.

| Page | LCP | CLS | Transferred Next.js JavaScript |
| --- | ---: | ---: | ---: |
| Opervia homepage | 1.01 s | 0.001 | 153 KiB |
| Quote homepage | 0.95 s | 0.000 | 156 KiB |
| Quote workspace | 3.18 s | 0.000 | 234 KiB |

The Quote homepage loads document-export code when an example is requested. The workspace defers secondary views. Its cold mobile LCP remains above the 2.5-second good threshold in this lab and is an optimization follow-up for the noindex application route.

## Analytics status

- **GA4 Measurement ID `G-RXYV3YW34C`** was confirmed with the site owner and matches the published tag. The active container on both production sites is **`GTM-WJ5C96R2`**. There are no Vercel environment overrides in either project. The ID is provided by each repository’s `.env.production`.
- The published container has one manual GA4 `page_view` tag. Google’s enhanced scroll and video measurement remain enabled. Automatic user-provided data collection is off. The site does not load GTM when Analytics is denied and no advertising tags are enabled.
- Browser tests verified reject and accept behavior, sharing preferences across subdomains, one manual page view per route, and cleaned canonical locations. Tests intercepted Google requests before transmission. Synthetic contact, quotation, query, and filename values were excluded from the tested request or dataLayer paths.
- All 14 implemented application events are mapped in [GA4 setup](analytics/GA4-SETUP.md), including the existing page-view event. The 13 other tags are pending GTM configuration. Keep enhanced measurement off for the launch and validate each tag with Tag Assistant and GA4 DebugView before publishing. Ads conversion tags remain unconfigured.

## Owner actions and release gates

1. In **Vercel → each project → Settings → Build and Deployment**, select Node.js **24.x** for subsequent builds. The project defaults currently show **26.x**. Both repos support Node.js 22 or 24 and the release checks used 24. Keep the framework preset **Next.js** and use `npm ci` and `npm run build` for the reviewed release.
2. Review the [GA4 manual setup](analytics/GA4-SETUP.md) and prepare the GTM changes in the existing workspace. Validate currently available Quote events and confirm the redesigned corporate events on the canonical domain during the approved release. Leave Google Ads disabled.
3. Confirm access to the existing `opervia.co` Search Console property. Public DNS already contains a Google verification TXT record. Account verification and index coverage still require a Search Console owner check. Follow the [Search Console procedure](SEARCH-CONSOLE.md), then submit both sitemaps after the site release.
4. Approve the production readiness report before deploying either repository or publishing the prepared GTM change. Both Vercel production deployments currently use source uploads. The corporate repository has a GitHub origin. No accessible GitHub origin is configured for Quote. Source upload remains available without linking GitHub.
5. After approval and deployment, recheck the canonical hosts, noindex headers on the Vercel aliases and Quote workspace, corporate inquiry, and analytics consent in production.

The remaining release gates are the 24.x build configuration, GTM mapping review, and owner approval. Search Console submission and field performance verification follow the release.
