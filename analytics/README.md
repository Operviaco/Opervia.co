# Opervia measurement and consent

This module is shared source for the independently deployed corporate site and Opervia Quote. Keep the consent runtime and fallback behavior consistent across repositories. The corporate deployment also registers portfolio-specific routes and events. The module provides one container loader, consent model, and event contract. Each new app supplies its origin and an explicit route map in its root layout. Register fixed public product, tool, template, and CTA labels in `contract.ts` before adding call sites.

## Enable it

1. Review the current GTM container **GTM-WJ5C96R2** using the dashboard steps below.
2. Both apps default to `NEXT_PUBLIC_GTM_ID=GTM-WJ5C96R2` in `.env.production`. If either Vercel project already has a **Production** override, update it to this ID so both projects use the same container. Keep the override out of Preview and Development. Rebuild after changes. Build-time and fallback route environment values must match.
3. Optionally set `NEXT_PUBLIC_GTM_CAMPAIGNS` to the same comma-separated set of approved public campaign slugs in all projects. For example, a configured `quote_launch` can be preserved from `?utm_source=google&utm_medium=cpc&utm_campaign=quote_launch`.

4. Keep `NEXT_PUBLIC_GTM_AD_TAGS_ENABLED` off until real Ads tags are configured and confirmed to respect advertising consent independently from GA4. Leave GA4 automatic events disabled before enabling this option and verify that advertising-only consent sends no GA4 requests. In the default setup, advertising-only consent does not load GTM.

Both apps use the standard GTM data layer and bootstrap with a consent gate. Development and Vercel Preview builds stay off by default. The browser loader also requires the app’s canonical HTTPS origin. The isolated browser test maps those origins to the local builds to exercise the integration.

The preference cookie `opervia_consent` is valid for 180 days and shared on the Opervia domain. Attribution cookies are set only with analytics or advertising measurement consent, and expire after 30 minutes. Only approved source, medium, and campaign labels are retained. Raw query strings, search terms, inbound referrer URLs, and personal fields are excluded from event payloads. Before loading the container, the runtime also sets the allowlisted Google tag page location and a blank referrer for Google-generated events. Keep GTM tags and variables limited to these sanitized values. With JavaScript disabled, the no-script iframe first checks the saved cookie on the application server and only redirects to Google's standard iframe after a prior grant of all optional purposes.

## Events

Every event has `page_type`, an allowlisted `page_path` and canonical `page_location`, and a blank `page_referrer`. When available, events include approved `utm_source`, `utm_medium`, and `utm_campaign`. Absent optional event fields are reset between pushes so GTM does not inherit older values.

| dataLayer event | When it fires | Additional parameters |
| --- | --- | --- |
| `opervia_page_view` | Once when an allowed route becomes active with analytics consent | `product_name` on Quote routes |
| `product_view` | A product card enters view or its detail page becomes active, once per route and product | `product_name` |
| `solution_view` | A published solution detail page becomes active | `solution_name` |
| `showcase_view` | A published showcase detail page becomes active | `showcase_name` |
| `project_inquiry_started` | The visitor edits or submits the live inquiry form, once per visit | `cta_location` |
| `project_inquiry_submitted` | Resend accepts the internal inquiry notification and the browser receives success | `cta_location` |
| `demo_click` | A visitor opens a real demo CTA | `product_name`, `cta_location` |
| `demo_started` | The Quote workspace is ready, once per visit to that route | `product_name` |
| `template_downloaded` | An example PDF, example workbook, or cost-items template download is initiated successfully | `template_type`, `cta_location`, `product_name` when applicable |
| `quotation_created` | A visitor creates a draft or duplicates a saved quote | `product_name`, `creation_method`, `cta_location` |
| `excel_import_completed` | The import wizard confirms and applies valid spreadsheet rows | `product_name`, `import_format`, `cta_location` |
| `excel_exported` | Customer or internal Excel export is generated and offered for download | `product_name`, `export_type`, `cta_location` |
| `pdf_exported` | Customer PDF is generated and offered for download | `product_name`, `cta_location` |
| `feedback_clicked` | The Quote feedback and early-access link is clicked | `product_name`, `cta_location` |
| `contact_click` | A visitor opens an Opervia contact email link | `cta_location`, `product_name` when applicable |

`tool_view`, `tool_started`, and `tool_completed` are active in the corporate calculator routes. The registry supplies a fixed public slug in `tool_name` and `calculator` in `tool_category`. Each of these events is sent at most once per route visit with analytics consent. Starting means editing a control or successfully copying or downloading a result. Completion means committing valid inputs or successfully copying or downloading a result. Tool conversion links use `cta_location=tool_cta` plus the same tool identifiers. No calculator inputs, results, or item labels enter the data layer. `purchase_interest_clicked` requires `product_name` and `cta_location` and is reserved for a real purchase-interest CTA. The public Quote demo has no purchase flow. Loading example data and restoring a backup do not count as new quotations.

Quote uses `product_name=opervia_quote`. Page types are `corporate`, `product`, `workspace`, `privacy`, `tool`, `templates`, `solution`, `showcase`, and `contact`. The runtime accepts only registered parameter values.

- Template types are `cost_items_xlsx`, `sample_quote_xlsx`, and `sample_quote_pdf`.
- CTA locations are `products`, `header`, `hero`, `footer`, `final_cta`, `contact_section`, `privacy`, `examples`, `import_dialog`, `help_dialog`, `export_dialog`, `workspace`, `saved_quotations`, `showcase`, and `contact_page`.
- `creation_method` is `new` or `duplicate`. `import_format` is `xlsx` or `csv`. `export_type` is `customer` or `internal`. Tool categories are `calculator`, `utility`, and `converter`.

The allowlist drops additional fields including filenames, quotations, totals, margins, free text, and all customer information. The dismissible choice interface and privacy pages allow visitors to change consent.

## GTM dashboard setup

1. Inspect currently published tags in **GTM-WJ5C96R2**. The application code has no pre-existing GA4 tags. Before enabling the container, remove duplicate GA4 configurations and review any All Pages, History Change, click, form, and Custom HTML tags. Prohibit DOM scraping, page search fields, raw URLs, click URLs, and enhanced conversions on the Quote workspace.
2. Create one Google tag for your existing GA4 web stream. Use the same Measurement ID for all Opervia subdomains and use automatic cookie domain for `opervia.co`. Turn off the tag's automatic page view and GA4 Enhanced Measurement page changes. Disable Enhanced Measurement that sends outbound links, form submissions, file downloads, or user-entered search query data. Configure one GA4 **page_view** event tag on the custom event `opervia_page_view`. Map the supplied safe `page_location` and blank `page_referrer` on the Google tag and GA4 event tags. Use the approved campaign fields as campaign parameters where appropriate. Do not map the browser's Page URL, Referrer, or Click URL variables.
3. Create Data Layer Variables for required fields and add exact custom-event triggers for the supported interaction events. For the corporate redesign, add `solution_name` and `showcase_name` and map them only on their respective view events. Map the fixed CTA location on both project inquiry events. Exclude raw links, form variables, email addresses, and user-entered text. Give GA4 tags an additional **analytics_storage** consent requirement. Create GA4 custom dimensions only for the standardized labels needed in reporting.
4. Google Ads conversion tags and a Conversion Linker can be configured with real account values when an action is selected for advertising measurement. Require **ad_storage** and **ad_user_data** for Ads measurement. Require **ad_personalization** for any personalization tags and leave those tags unconfigured unless you have a clear use for them. Select and count each conversion once in Ads. For the same conversion action, use either a native Ads tag or a GA4 key-event import.
5. Use one GA4 property and web stream to maintain visitor attribution across the shared Opervia cookie domain. There is no separate application identity or tracking ID. Review cross-domain settings only if a product moves to a different registrable domain.

## Verify in Google Tag Assistant

1. Open GTM **Preview**, connect it to the configured production or local production build, and use a fresh test browser. Make sure Chrome permits Tag Assistant to run. Before clicking a choice, the GTM script is held back by design, so Tag Assistant may display a waiting screen.
2. Check the browser Network and Application tabs. Before consent and after **Reject**, the container should be absent and no analytics or advertising storage should be written. Inspect `window.dataLayer` for the four default-denied signals.
3. Open **Cookie settings → Manage Preferences**, enable analytics only, and save. Verify one container request, granted analytics and denied advertising, one manual page view per route, and the expected events when trying the demo and importing or exporting documents. Check Tag Assistant's **Consent** tab and each tag's fired or blocked status.
4. Try **Accept** in a fresh browser. Switch between the corporate site, the demo landing page, and the Quote workspace to check attribution and cross-subdomain consent. Test a known UTM campaign and confirm unknown and raw values are absent. Reopen settings and withdraw consent. The app reloads when an active permission is withdrawn to stop tags from the previous document.
5. Use GA4 DebugView to check one Page View and one event per action. Use Tag Assistant to verify Ads identification, consent, and tag configuration using the real account values. Do not publish the GTM container until the privacy checks pass.

Run `npm run test:analytics` for the consent, production gating, and data contract tests.

### Run the isolated browser test

In separate terminals, build and start the corporate site on port 3100 and Quote on port 3200. Set `NEXT_PUBLIC_GTM_ID=GTM-WJ5C96R2` and `NEXT_PUBLIC_GTM_CAMPAIGNS=quote_launch` for the builds and servers. From the Quote repository, run:

```sh
PLAYWRIGHT_GTM_ENABLED=1 PLAYWRIGHT_BASE_URL=http://127.0.0.1:3200 npm run test:e2e -- analytics.spec.ts
```

The test routes both public hostnames to the local servers, stubs the Google script, and aborts other external requests. It does not use the production websites or send analytics to Google.
