import assert from "node:assert/strict";
import { test } from "node:test";
import { previewOrigins, previewRequest, registration, sampleMerchant } from "../lib/corporate/early-access.ts";

const choices = { volume:"6–25", challenges:["price","quantity"], consent:true };

test("registration requires explicit consent, recognized invoice volume and at least one challenge", () => {
  assert.equal(registration.safeParse({...sampleMerchant,...choices}).success,true);
  for (const change of [{consent:false},{volume:"6"},{challenges:[]},{challenges:["unknown"]},{challenges:["price","price"]}]) {
    assert.equal(registration.safeParse({...sampleMerchant,...choices,...change}).success,false);
  }
});

test("registration validates email, Shopify store URL and optional comment length", () => {
  for (const change of [
    {email:"invalid"},{email:"a@example.com\r\nBCC: b@example.com"},
    {store:"http://sample.myshopify.com"},{store:"https://user:pass@sample.myshopify.com"},
    {store:"https://localhost"},{comments:"a".repeat(501)},
  ]) assert.equal(registration.safeParse({...sampleMerchant,...choices,...change}).success,false);
});

test("preview accepts only fixed choices and rejects personal data or a filled honeypot", () => {
  assert.equal(previewRequest.safeParse({...choices,companyFax:""}).success,true);
  assert.equal(previewRequest.safeParse({...choices,email:"person@example.com"}).success,false);
  assert.equal(previewRequest.safeParse({...choices,comments:"Anything"}).success,false);
  assert.equal(previewRequest.safeParse({...choices,companyFax:"Bot"}).success,false);
});

test("production cannot activate the sample endpoint", () => {
  assert.deepEqual(previewOrigins({VERCEL_ENV:"production",CONTACT_PREVIEW_MODE:"true",VERCEL_URL:"opervia.vercel.app"}),[]);
  assert.deepEqual(previewOrigins({VERCEL_ENV:"preview",VERCEL_URL:"preview.vercel.app",VERCEL_BRANCH_URL:"example.com"}),["https://preview.vercel.app"]);
  assert.deepEqual(previewOrigins({CONTACT_PREVIEW_MODE:"true"}),["http://localhost:3000","http://127.0.0.1:3000"]);
});
