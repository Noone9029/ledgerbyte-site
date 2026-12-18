import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { runInNewContext } from "node:vm";
import ts from "typescript";
import { z } from "zod";

const source = readFileSync(new URL("../src/app/api/contact/route.ts", import.meta.url), "utf8");
const code = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText;
const now = Date.UTC(2026, 11, 17);
const service = "Accounting & Bookkeeping";

// Each test gets a fresh rate-limit map and a local email stub. Never load
// the real provider, process environment or network into the route.
function contactRoute() {
  const sent = [];
  class Resend {
    emails = {
      async send(mail) {
        sent.push(mail);
        return { data: { id: "mock-" + sent.length } };
      },
    };
  }
  const modules = {
    "next/server": { NextResponse: Response },
    resend: { Resend },
    zod: { z },
    "@/lib/enquiry-options": {
      currentEnquiryName: value => value,
      financeEnquiryChoices: [service],
      selectedOffer: () => undefined,
    },
  };
  const exports = {};
  runInNewContext(code, {
    exports, URL, Date: { now: () => now },
    require: name => modules[name],
    process: { env: { RESEND_API_KEY: "mock", CONTACT_FROM_EMAIL: "test@example.invalid" } },
  });
  function submit(ageMs, fields = {}) {
    return exports.POST(new Request("https://example.invalid/api/contact", {
      method: "POST",
      body: JSON.stringify({
        fullName: "Test visitor", email: "qa@example.invalid", location: "UAE",
        service, startedAt: now - ageMs, ...fields,
      }),
    }));
  }
  return { sent, submit };
}

for (const age of [-30_000, 0, 1_100, 3_300]) {
  test(`a valid enquiry aged ${age} ms reaches the provider exactly once`, async () => {
    const { sent, submit } = contactRoute();
    const result = await submit(age);
    assert.equal(result.status, 201);
    assert.equal((await result.json()).enquiryId, "mock-1");
    assert.equal(sent.length, 1);
  });
}

test("invalid, stale, far-future and honeypot submissions send no email", async () => {
  const { sent, submit } = contactRoute();
  assert.equal((await submit(0, { email: "invalid" })).status, 400);
  assert.equal((await submit(86_400_001)).status, 400);
  assert.equal((await submit(-300_001)).status, 400);
  assert.equal((await submit(0, { website: "spam" })).status, 202);
  assert.equal(sent.length, 0);
});

test("fast submissions are still subject to the per-IP limit", async () => {
  const { sent, submit } = contactRoute();
  for (let i = 0; i < 5; i++) assert.equal((await submit(0)).status, 201);
  assert.equal((await submit(0)).status, 429);
  assert.equal(sent.length, 5);
});
