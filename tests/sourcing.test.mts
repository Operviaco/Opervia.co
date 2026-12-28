import assert from "node:assert/strict";
import { test } from "node:test";
import { handleSourcing, sourcingConfig, sourcingEmails, sourcingSchema } from "../lib/trade/inquiry.ts";
import { tradePath } from "../lib/trade/routes.ts";

const request = {
  locale:"tr", fullName:"Sample Buyer", companyName:"Sample Business", email:"buyer@example.com",
  phone:"+90 212 555 0123", country:"Türkiye", category:"electronics", product:"Camera <Sample>", quantity:"100",
  budget:"USD 8,500", destination:"İstanbul, Türkiye", reference:"https://example.com/catalog", details:"Sample & test",
  privacy:true,
};

test("sourcing validates required fields, quantities, references, and consent", () => {
  assert.equal(sourcingSchema.safeParse(request).success,true);
  for (const changes of [
    {companyName:""}, {quantity:"0"}, {quantity:"12.5"}, {email:"abc@example.com\r\nBCC: test@example.com"},
    {category:"inventory"}, {reference:"javascript:alert(1)"}, {reference:"https://name:password@example.com"}, {privacy:false},
  ]) assert.equal(sourcingSchema.safeParse({...request,...changes}).success,false);
});

test("notification escapes submitted values and acknowledgements are localized", () => {
  const result = sourcingEmails(sourcingSchema.parse(request),"notifications@opervia.co","arda@opervia.co");
  assert.match(result.notification.html,/Camera &lt;Sample&gt;/u);
  assert.match(result.notification.text,/Quantity: 100/u);
  assert.equal(result.notification.reply_to,request.email);
  assert.match(result.acknowledgement.html,/<html lang="tr">/u);
  assert.equal(result.acknowledgement.reply_to,"arda@opervia.co");
});

test("Vercel review submits without delivery, while origin and honeypot are enforced", async () => {
  const config = sourcingConfig({VERCEL_ENV:"preview",VERCEL_URL:"opervia-test.vercel.app"});
  const post = (origin: string, body: object) => new Request("https://opervia-test.vercel.app/api/sourcing",{
    method:"POST",headers:{origin,"content-type":"application/json"},body:JSON.stringify(body),
  });
  const dependencies = {fetcher:async () => { throw new Error("External providers must never run in preview"); }};
  const valid = await handleSourcing(post("https://opervia-test.vercel.app", request),config,dependencies);
  assert.equal(valid.status,200);
  assert.deepEqual(await valid.json(),{status:"preview"});
  assert.equal((await handleSourcing(post("https://opervia-test.vercel.app",{...request,companyFax:"filled"}),config)).status,400);
  assert.equal((await handleSourcing(post("https://example.com",request),config)).status,403);
  assert.equal(sourcingConfig({VERCEL_ENV:"production",CONTACT_PREVIEW_MODE:"true"}).mode,"off");
});

test("sourcing links preserve localized routes and reserve corporate paths", () => {
  assert.equal(tradePath("en","home"),"/sourcing");
  assert.equal(tradePath("ja","home"),"/ja");
  assert.equal(tradePath("tr","request-a-quote"),"/tr/request-a-quote");
});
