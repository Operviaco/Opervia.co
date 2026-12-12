import assert from "node:assert/strict";
import test from "node:test";
import { cleanEvent, denied, eventAllowed } from "../analytics/contract.ts";
import { getContactConfig } from "../lib/contact/config.ts";
import { contactEmails } from "../lib/contact/email.ts";
import { handleContact } from "../lib/contact/handler.ts";
import { deliveryKey, limitContact, verifyChallenge } from "../lib/contact/providers.ts";
import { inquirySchema } from "../lib/contact/schema.ts";

const productionEnv = {
  VERCEL_ENV: "production", CONTACT_LIVE_ENABLED: "true",
  CONTACT_FROM_EMAIL: "notifications@opervia.co", CONTACT_TO_EMAIL: "arda@opervia.co",
  NEXT_PUBLIC_TURNSTILE_SITE_KEY: "mock-site-key", TURNSTILE_SECRET_KEY: "mock-turnstile",
  RESEND_API_KEY: "mock-resend", CONTACT_IDEMPOTENCY_SECRET: "unit-test-secret-with-at-least-32-characters",
  UPSTASH_REDIS_REST_URL: "https://example-test.upstash.io", UPSTASH_REDIS_REST_TOKEN: "mock-redis",
};
const config = getContactConfig(productionEnv);
assert.equal(config.mode, "live");
const origin = "https://opervia.co";
const details = {
  fullName: "Bel <Tester>", companyName: "Synthetic Company", email: "tester@example.com",
  description: "Review our sample <script>alert(1)</script> internal workflow.\r\nThanks.",
  privacy: true,
};
const input = { ...details, token: "mock-challenge", companyFax: "" };

function makeRequest(value: unknown = input, options: {
  origin?: string; ip?: string; type?: string; contentLength?: string; raw?: string;
} = {}) {
  const headers: Record<string, string> = { origin: options.origin ?? origin, "content-type": options.type ?? "application/json" };
  if (options.ip !== "") headers["x-vercel-forwarded-for"] = options.ip ?? "192.0.2.42";
  if (options.contentLength) headers["content-length"] = options.contentLength;
  return new Request(origin + "/api/contact", { method: "POST", headers, body: options.raw ?? JSON.stringify(value) });
}

const validProof = { success: true, action: "project_inquiry", hostname: "opervia.co" };

function mockProviders(options: {
  limited?: boolean; rateStatus?: number; proof?: object; notifyStatus?: number; acknowledgeStatus?: number; malformedNotice?: boolean;
} = {}) {
  const calls: { url: string; key: string | null; body: string }[] = [];
  const fetcher: typeof fetch = async (request, init) => {
    const url = String(request);
    const key = new Headers(init?.headers).get("idempotency-key");
    calls.push({ url, key, body: String(init?.body) });
    if (url.endsWith(".upstash.io")) return Response.json({ result: options.limited ? 0 : 1 }, { status: options.rateStatus ?? 200 });
    if (url.endsWith("/siteverify")) return Response.json(options.proof ?? validProof);
    assert.equal(url, "https://api.resend.com/emails");
    assert.ok(key);
    const notify = key.includes("-notice-");
    if (notify && options.malformedNotice) return Response.json({ accepted: true });
    const status = notify ? options.notifyStatus : options.acknowledgeStatus;
    return Response.json(status && status !== 200 ? { message: "provider failure" } : { id: "synthetic-message-id" },
      { status: status ?? 200 });
  };
  return { calls, fetcher, log: () => {} };
}

test("configuration requires approval, production, verified domain syntax, and all protection credentials", () => {
  assert.equal(config.from, "notifications@opervia.co");
  for (const env of [
    { ...productionEnv, CONTACT_LIVE_ENABLED: undefined }, { ...productionEnv, VERCEL_ENV: "preview" },
    { ...productionEnv, TURNSTILE_SECRET_KEY: "" }, { ...productionEnv, UPSTASH_REDIS_REST_URL: "https://bad.example" },
    { ...productionEnv, CONTACT_FROM_EMAIL: "other@example.com" }, { ...productionEnv, CONTACT_TO_EMAIL: "other@opervia.co" },
    { ...productionEnv, CONTACT_IDEMPOTENCY_SECRET: "too-short" },
  ]) assert.equal(getContactConfig(env).mode, "off");
  assert.equal(getContactConfig({ CONTACT_PREVIEW_MODE: "true", VERCEL: "1" }).mode, "off");
});

test("preview accepts only allowed origins, validates input, and calls no provider", async () => {
  const preview = getContactConfig({ CONTACT_PREVIEW_MODE: "true" });
  assert.equal(preview.mode, "preview");
  const services = mockProviders();
  assert.equal((await handleContact(makeRequest(input), preview, services)).status, 403);
  const valid = await handleContact(makeRequest(input, { origin: "http://127.0.0.1:3000" }), preview, services);
  assert.deepEqual(await valid.json(), { status: "preview" });
  const bad = await handleContact(makeRequest({ ...input, privacy: false }, { origin: "http://localhost:3000" }), preview, services);
  assert.equal(bad.status, 422);
  assert.equal(services.calls.length, 0);
});

test("invalid fields, honeypot, external origin, invalid JSON, and size caps are enforced before providers", async () => {
  const services = mockProviders();
  const invalid = await handleContact(makeRequest({ ...input, fullName: " ", companyName: "Invalid\nCompany",
    email: "x@example.com\r\nBcc:other@example.com",
    description: " ", privacy: false }), config, services);
  assert.equal(invalid.status, 422);
  assert.deepEqual(Object.keys((await invalid.json()).fields).sort(),
    ["companyName", "description", "email", "fullName", "privacy"]);
  for (const [request, status] of [
    [makeRequest({ ...input, companyFax: "bot" }), 400], [makeRequest(input, { origin: "https://external.example" }), 403],
    [makeRequest(input, { type: "application/x-www-form-urlencoded" }), 415], [makeRequest(input, { raw: "{oops" }), 400],
    [makeRequest(input, { contentLength: "17000" }), 413], [makeRequest(input, { raw: "x".repeat(17000) }), 413],
  ] as const) assert.equal((await handleContact(request, config, services)).status, status);
  assert.equal(services.calls.length, 0);
});

test("distributed rate limit is enforced before Turnstile and email and fails closed", async () => {
  const limited = mockProviders({ limited: true });
  const response = await handleContact(makeRequest(), config, limited);
  assert.equal(response.status, 429);
  assert.ok(Number(response.headers.get("retry-after")) > 0);
  assert.equal(limited.calls.length, 1);
  const data = JSON.parse(limited.calls[0].body);
  assert.equal(data[0], "EVAL");
  assert.ok(data[3].includes("opervia-contact-v1"));
  assert.doesNotMatch(limited.calls[0].body, /192\.0\.2\.42|Tester|Synthetic Company|tester@example\.com/);
  const unavailable = mockProviders({ rateStatus: 500 });
  assert.equal((await handleContact(makeRequest(), config, unavailable)).status, 503);
  assert.equal((await handleContact(makeRequest(input, { ip: "" }), config, limited)).status, 503);
  const start = await limitContact(makeRequest(), config, limited.fetcher, 3_600_000);
  assert.equal(start.retryAfter, 600);
});

test("Turnstile requires success, correct host and action, and a fresh token", async () => {
  for (const proof of [
    { ...validProof, hostname: "bogus.example" }, { ...validProof, action: "other" },
    { success: false, "error-codes": ["timeout-or-duplicate"] },
  ]) {
    const services = mockProviders({ proof });
    assert.equal((await handleContact(makeRequest(), config, services)).status, 403);
    assert.equal(services.calls.length, 2);
  }
  const services = mockProviders();
  assert.equal(await verifyChallenge("", config, services.fetcher), false);
  assert.equal(services.calls.length, 0);
  const systemError = mockProviders({ proof: { success: false, "error-codes": ["invalid-input-secret"] } });
  assert.equal((await handleContact(makeRequest(), config, systemError)).status, 503);
});

test("valid submission sends validated notification first, then acknowledges with the requested Reply-To", async () => {
  const services = mockProviders();
  const result = await handleContact(makeRequest(), config, services);
  assert.equal(result.status, 200);
  assert.deepEqual(await result.json(), { status: "accepted", acknowledgement: "accepted" });
  assert.equal(result.headers.get("cache-control"), "no-store");
  assert.equal(services.calls.length, 4);
  const [[notice, noticeKey], [ack, ackKey]] = services.calls.slice(2).map(({ body, key }) => [JSON.parse(body), key]);
  assert.notEqual(noticeKey, ackKey);
  assert.equal(notice.to, "arda@opervia.co");
  assert.equal(notice.reply_to, "tester@example.com");
  assert.equal(ack.to, "tester@example.com");
  assert.equal(ack.reply_to, "arda@opervia.co");
  assert.match(notice.html, /&lt;script&gt;alert\(1\)&lt;\/script&gt;/);
  assert.match(notice.text, /Message/);
  assert.doesNotMatch(notice.text + notice.html, /Website|Industry|Service of interest|Estimated budget|Project timeline/);
  assert.match(ack.html, /Bel &lt;Tester&gt;/);
  assert.doesNotMatch(ack.text, /internal workflow/);
});

test("notification failure and malformed provider acceptance prevent acknowledgement", async () => {
  for (const failure of [{ notifyStatus: 409 }, { notifyStatus: 500 }, { malformedNotice: true }]) {
    const services = mockProviders(failure);
    assert.equal((await handleContact(makeRequest(), config, services)).status, 503);
    assert.equal(services.calls.length, 3);
  }
});

test("acknowledgement failure returns success once notification is accepted", async () => {
  const services = mockProviders({ acknowledgeStatus: 500 });
  const result = await handleContact(makeRequest(), config, services);
  assert.equal(result.status, 200);
  assert.deepEqual(await result.json(), { status: "accepted", acknowledgement: "unconfirmed" });
});

test("duplicate requests reuse both provider keys across retries and independent invocations", async () => {
  const first = mockProviders();
  const retry = mockProviders();
  await handleContact(makeRequest(), config, first);
  await handleContact(makeRequest({
    ...input, email: "tester@EXAMPLE.COM", description: input.description.replace("\r\n", "\n"), token: "fresh",
  }), config, retry);
  assert.deepEqual(first.calls.slice(2).map(({ key }) => key), retry.calls.slice(2).map(({ key }) => key));
  const inquiry = inquirySchema.parse(details);
  assert.notEqual(deliveryKey(inquiry, config.secret, "notice"), deliveryKey({ ...inquiry, companyName: "" }, config.secret, "notice"));
});

test("email preview markup and analytics contract exclude data that should stay private", () => {
  const messages = contactEmails(inquirySchema.parse(details), config.from, config.to);
  assert.doesNotMatch(messages.notification.html, /<script>/i);
  assert.ok(messages.acknowledgement.text.includes("reply"));
  for (const name of ["project_inquiry_started", "project_inquiry_submitted"] as const) {
    assert.deepEqual(cleanEvent(name, { ...input, cta_location: "contact_page" }), { cta_location: "contact_page" });
    assert.equal(eventAllowed(name, { ...denied, ads: true }), false);
  }
  assert.deepEqual(cleanEvent("demo_click", { cta_location: "showcase", showcase_name: "spreadsheet-to-quotation" }),
    { cta_location: "showcase", showcase_name: "spreadsheet-to-quotation" });
});


test("company can be omitted and short messages are accepted without retaining retired fields", async () => {
  const services = mockProviders();
  const optionalCompany = { ...input, companyName: undefined, description: "Hi!" };
  const result = await handleContact(makeRequest(optionalCompany), config, services);
  assert.equal(result.status, 200);
  const notice = JSON.parse(services.calls[2].body);
  assert.doesNotMatch(notice.html + notice.text, /<strong>Company<|Company:/);
  assert.match(notice.text, /Hi!/);

  const removedFields = await handleContact(makeRequest({ ...optionalCompany, website: "https://example.com" }), config, services);
  assert.equal(removedFields.status, 422);
  assert.equal(services.calls.length, 4);
});
