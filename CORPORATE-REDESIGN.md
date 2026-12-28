# Opervia corporate website redesign

The v2.0 color tokens live in `app/theme.css`. Corporate components and layouts live in `app/corporate.css`. The shared header, mobile navigation, footer, sections, links, pricing table, and product visuals live in `components/corporate`. Inter is self-hosted under [the SIL Open Font License](public/corporate/Inter-OFL.txt).

## Routes and compatibility

- The corporate homepage, Audit, pricing, company, contact, early access, privacy, and terms use the shared corporate shell. The former `/about` redirects permanently to `/company`.
- The Quote feature page remains at `/products/opervia-quote` with its existing metadata, site link, demo link, and workflow. The standalone `quote.opervia.co` app is outside this change.
- `/products`, `/tools`, `/solutions`, `/resources`, and `/showcase` retain their paths. The Turkish and Japanese sourcing route structure is retained. English sourcing services, industries, process, and quote links retain their existing paths. The previous sourcing home and English pages that now share corporate URLs are available at `/sourcing`, `/sourcing/about`, `/sourcing/contact`, and `/sourcing/privacy`.
- The sitemap includes the corporate pages and the preserved sourcing pages. Early access remains noindex pending legal review. Existing consent-gated GTM/GA4 IDs and event contracts remain in place. The early access form has no analytics event or transmission of merchant details.

## Early access and legal review

The existing provider variables were not configured in the linked Vercel project at inspection. The review form uses fixed sample identity details and sends only allowed option values, a sample consent checkbox, and an empty honeypot. The preview endpoint verifies origin, caps the body, and validates the request server-side. It records nothing and is disabled in production. Use `CONTACT_PREVIEW_MODE=true npm run dev` for a local sample flow.

Before public registration, approve the privacy notice and terms, verify data-controller identity, retention and withdrawal procedures, approve a delivery or persistence mechanism, and configure abuse prevention and rate limiting. Verify the full delivery flow before reporting registrations as successful. Website privacy and usage terms are carried forward. They do not serve as finalized Audit commercial terms.

Audit capabilities and pricing describe planned commercial features. All invoice figures in preview imagery are synthetic. The branch excludes any modifications to the Shopify app and live deployment.

## v2.0 design and pricing

| Token | Color |
| --- | --- |
| Primary background | `#101F1B` |
| Secondary background | `#192D26` |
| Surface | `#223A30` |
| Accent | `#B7C9BC` |
| Primary text | `#F0F2ED` |
| Secondary text | `#9BA9A1` |
| Borders | `#385849` |

The Audit and Pricing pages share one pricing table. Planned monthly prices in USD are Free $0 for 5 invoices, Starter $12 for 25, Growth $29 for 60, Business $59 for 150, and Enterprise custom above 150. All plans include the same planned commercial features. The free plan is permanent. Early access carries no payment commitment.
