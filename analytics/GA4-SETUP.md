# Opervia GA4 and GTM setup

Use the existing container **GTM-WJ5C96R2** and the confirmed GA4 web stream **G-RXYV3YW34C** for `opervia.co` and `quote.opervia.co`. This runbook describes work in the existing GTM workspace. Keep it in draft until testing and approval.

## 1. Preserve the existing Google tag and page-view tag

1. In **GTM → Workspace → Tags**, open the Google tag for `G-RXYV3YW34C`. Verify that `send_page_view` is `false` under **Configuration settings**. Keep one Google tag and use its default first-party cookie domain. For the current GA4-only setup, also require `analytics_storage` in the Google tag’s **Consent settings**. The two Opervia hosts share a registrable domain.
2. Open the existing GA4 **page_view** tag. Its trigger must be **Custom Event → Event name** `opervia_page_view`, with **Use regex matching** unchecked.
3. On that tag, verify that `page_location` is `{{page_location}}` and `page_referrer` is `{{page_referrer}}`. These are Version 2 Data Layer Variables. Under **Advanced settings → Consent settings → Require additional consent for tag to fire**, select `analytics_storage`. Under **Tag firing options**, leave **Once per event**.
4. In **GA4 → Admin → Data streams → Opervia web stream**, keep **Enhanced measurement** off for the launch. This includes its page changes, forms, search, outbound clicks, downloads, scroll, and video options. The app already emits the relevant custom interactions. In **Configure tag settings → Allow user-provided data capabilities**, keep the main switch off. Keep any Google Ads or enhanced-conversion tags out of the launch workspace.
5. Leave consent defaults and consent updates to the application. Review the workspace for duplicate Google tags, default page-view tags, duplicate custom-event triggers, Custom HTML, and other tags that read from the page. Keep the one page-view tag from step 2.

## 2. Add Version 2 Data Layer Variables

For each row below, use **GTM → Variables → User-Defined Variables → New → Data Layer Variable**. Enter the exact string in **Data Layer Variable Name**, select **Version 2**, and use the same name as the variable label. Reuse existing variables when their configuration matches.

| Variable | Value |
| --- | --- |
| `page_location`, `page_referrer` | Approved canonical page URL without query or fragment, and a blank referrer. |
| `page_type` | Registered page category. |
| `product_name` | Registered product label such as `opervia_quote`. |
| `solution_name`, `showcase_name` | Registered corporate catalog slugs. |
| `cta_location` | Registered location label. |
| `tool_name`, `tool_category` | Published calculator slug and fixed category. |
| `template_type`, `creation_method`, `import_format`, `export_type` | Fixed application labels for the action. |
| `utm_source`, `utm_medium`, `utm_campaign` | Optional approved attribution labels. Map them to GA4's `campaign_source`, `campaign_medium`, and `campaign_name` respectively if campaign reporting is needed. |

Keep data-layer paths and variables exact. Avoid GTM built-ins for Page URL, Referrer, Click URL, Click Text, Form URL, Element, and raw query or DOM values. Do not collect customer names, emails, telephone numbers, spreadsheets, filenames, quote numbers or amounts, internal costs, margins, text, or inquiry contents.

## 3. Create one exact trigger and event tag per interaction

1. Go to **Triggers → New → Trigger Configuration → Custom Event**.
2. Set **Event name** to the exact **dataLayer event** in the table, keep regex matching off, and select **All Custom Events**. Name it `Event - <event>` and save.
3. Go to **Tags → New → Tag Configuration → Google Analytics: GA4 Event**. Enter the existing Measurement ID `G-RXYV3YW34C` and the exact **GA4 event** below.
4. Under **Event Parameters**, add `page_location = {{page_location}}`, `page_referrer = {{page_referrer}}`, and `page_type = {{page_type}}`. Add only the extra fields for that row, using a Data Layer Variable of the same name. Map approved campaign values if you added them in section 2.
5. Under **Advanced settings → Consent settings**, require `analytics_storage`. Use **Once per event** and attach only the exact trigger created for this event. Save. Repeat for the remaining interactions. For the existing page-view tag, update its fields rather than creating a second tag.

| dataLayer event | GA4 event | Source | Additional fields |
| --- | --- | --- | --- |
| `opervia_page_view` | `page_view` | Both sites, once per approved route visit | `product_name` where available |
| `solution_view` | `solution_view` | Corporate solution detail | `solution_name` |
| `product_view` | `product_view` | Corporate product cards/detail and Quote landing | `product_name` |
| `showcase_view` | `showcase_view` | Corporate showcase detail | `showcase_name` |
| `demo_click` | `demo_click` | Both sites’ live demo links | `product_name` or `showcase_name`, `cta_location`, and tool identifiers when available |
| `project_inquiry_started` | `project_inquiry_started` | First interaction with the live contact form | `cta_location` |
| `project_inquiry_submitted` | `project_inquiry_submitted` | Successful live server response after Resend accepts the internal notification | `cta_location` |
| `contact_click` | `contact_click` | Direct contact links and calculator project inquiry CTA | `cta_location`, product or tool identifiers when available |
| `tool_view` | `tool_view` | Published calculator route | `tool_name`, `tool_category` |
| `tool_started` | `tool_started` | First eligible calculator interaction | `tool_name`, `tool_category` |
| `tool_completed` | `tool_completed` | First valid committed calculation, copy, or download | `tool_name`, `tool_category` |
| `demo_started` | `demo_started` | Quote workspace becomes ready | `product_name` |
| `template_downloaded` | `template_downloaded` | Quote’s sample cost workbook, sample quote workbook, or sample PDF downloads | `product_name`, `cta_location`, `template_type` |
| `quotation_created` | `quotation_created` | New or duplicated draft in Quote | `product_name`, `cta_location`, `creation_method` |
| `excel_import_completed` | `excel_import_completed` | Successful application of valid imported spreadsheet rows | `product_name`, `cta_location`, `import_format` |
| `excel_exported` | `excel_exported` | Quote generates an internal or customer workbook | `product_name`, `cta_location`, `export_type` |
| `pdf_exported` | `pdf_exported` | Quote generates a customer PDF | `product_name`, `cta_location` |
| `feedback_clicked` | `feedback_clicked` | Quote feedback and early-access email link | `product_name`, `cta_location` |

The submitted event measures internal notification acceptance. The direct email alternative emits only a contact click. The private preview emits no inquiry events. Map the three tool events when the tool routes go live. Leave `purchase_interest_clicked` unconfigured until the purchase flow exists. Product and corporate events from the redesigned corporate site become testable on the canonical domain after that release. Development and noncanonical Vercel preview origins intentionally disable the live container.

## 4. Test and register reporting fields

1. In GTM, click **Preview**, connect to `https://opervia.co`, and start with no saved preference. Reject optional cookies and confirm the container stays unloaded. In **Cookie settings**, grant **Analytics** only and reconnect Tag Assistant if needed. Open the Quote subdomain from the same browser and verify that the choice is shared. Repeat in a fresh browser with only advertising measurement allowed. The production app does not load GTM for that choice while Ads tags are disabled.
2. In **Tag Assistant**, check **Consent** and inspect each relevant tag’s parameters and firing count. The expected result is one view per visited registered route and one event per applicable action. On Quote, use sample data for a new draft, import, and exports.
3. In **GA4 → Admin → DebugView**, confirm the expected events and approved parameter values. If Preview events do not appear in DebugView, add `debug_mode = true` to a draft tag while testing and remove it before publishing. Inspect the browser’s Network tab for GA collection endpoints. Expected page values include `https://opervia.co/` and `https://quote.opervia.co/app`. Your synthetic query, referrer detail, customer fields, and local filenames should be absent. Withdraw Analytics in Cookie settings and verify that new requests stop.
4. If you want reporting breakdowns, go to **GA4 → Admin → Custom definitions → Create custom dimension**, set **Scope → Event**, and choose only the reporting fields you need. Useful fields include `page_type`, `product_name`, `cta_location`, `solution_name`, and `showcase_name`. Use standard GA4 page and campaign dimensions for those values.
5. Publish an approved GTM workspace through **Submit → Publish and Create Version → Publish**. Repeat the consent and event checks after publishing. Keep the existing container, stream, and separate code-release approval.
