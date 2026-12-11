import assert from "node:assert/strict";
import test from "node:test";
import {
  accepted, approvedCampaigns, cleanAttribution, cleanEvent, consentSignals, denied,
  encodeConsent, eventAllowed, firstPartyDomain, gtmContainer, parseConsent,
} from "../analytics/contract.ts";

test("production uses a valid configured container and preview or development defaults off", () => {
  assert.equal(gtmContainer("GTM-WJ5C96R2", "production", "production"), "GTM-WJ5C96R2");
  assert.equal(gtmContainer("GTM-WJ5C96R2", "development"), undefined);
  assert.equal(gtmContainer("GTM-WJ5C96R2", "production", "preview"), undefined);
  assert.equal(gtmContainer("G-EXAMPLE123", "production"), undefined);
});
test("Consent Mode v2 denies all optional signals and validates stored purposes", () => {
  assert.deepEqual(consentSignals(denied), {
    analytics_storage: "denied", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied",
  });
  assert.deepEqual(Object.values(consentSignals(accepted)), Array(4).fill("granted"));
  assert.deepEqual(parseConsent(encodeConsent({ analytics: true, ads: false, personalization: true })), { analytics: true, ads: false, personalization: false });
  assert.equal(parseConsent("v1.101"), null);
  assert.equal(parseConsent("v0.111"), null);
});
test("only Opervia and actual subdomains share cookies", () => {
  assert.equal(firstPartyDomain("opervia.co"), "opervia.co");
  assert.equal(firstPartyDomain("quote.opervia.co"), "opervia.co");
  assert.equal(firstPartyDomain("notopervia.co"), undefined);
  assert.equal(firstPartyDomain("opervia.co.example.net"), undefined);
});
test("event payloads drop confidential and arbitrary fields at runtime", () => {
  const fields = cleanEvent("excel_import_completed", {
    product_name: "opervia_quote", cta_location: "import_dialog", import_format: "xlsx",
    file_name: "secret.xlsx", customer: "Private Customer", subtotal: 997, spreadsheet: "secret data",
  });
  assert.deepEqual(fields, { product_name: "opervia_quote", cta_location: "import_dialog", import_format: "xlsx" });
  assert.equal(cleanEvent("demo_click", { product_name: "visitor supplied text", cta_location: "hero" }), null);
  assert.equal(cleanEvent("tool_view", { tool_name: "unregistered calculator", tool_category: "calculator" }), null);
});
test("analytics and ad measurement have separate event gates", () => {
  const ads = { analytics: false, ads: true, personalization: false };
  assert.equal(eventAllowed("excel_exported", denied), false);
  assert.equal(eventAllowed("excel_exported", ads), false);
  assert.equal(eventAllowed("demo_started", ads), true);
  assert.equal(eventAllowed("excel_exported", { ...denied, analytics: true }), true);
});
test("campaign fields preserve only enumerated sources, media, and approved named campaigns", () => {
  const campaigns = approvedCampaigns("dec_launch, private@example.test, planned-product");
  const values = new URLSearchParams("utm_source=Google&utm_medium=cpc&utm_campaign=dec_launch&utm_term=private+information&project=hidden");
  assert.deepEqual(cleanAttribution(values, campaigns), { utm_source: "google", utm_medium: "cpc", utm_campaign: "dec_launch" });
  assert.deepEqual(cleanAttribution(new URLSearchParams("utm_source=google&utm_source=linkedin&utm_campaign=unknown"), campaigns), {});
});

test("portfolio events accept only registered slugs and exclude inquiry content", () => {
  assert.deepEqual(cleanEvent("solution_view", { solution_name: "workflow-automation", email: "private@example.test" }), {
    solution_name: "workflow-automation",
  });
  assert.deepEqual(cleanEvent("showcase_view", { showcase_name: "spreadsheet-to-quotation" }), {
    showcase_name: "spreadsheet-to-quotation",
  });
  assert.equal(cleanEvent("showcase_view", { showcase_name: "private-project" }), null);
  assert.deepEqual(cleanEvent("project_inquiry_started", {
    cta_location: "contact_page", subject: "Private project", body: "Confidential requirements",
  }), { cta_location: "contact_page" });
  assert.equal(eventAllowed("project_inquiry_started", { analytics: false, ads: true, personalization: false }), false);
});
