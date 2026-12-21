import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import ts from "typescript";

function environment(pathname = "/contact") {
  const source = readFileSync(new URL("../src/lib/analytics.ts", import.meta.url), "utf8");
  const code = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  const jar = new Map(), events = [], window = { gtag: (...args) => events.push(JSON.parse(JSON.stringify(args))) };
  const document = { referrer: "https://chatgpt.com/c/private-conversation?email=private@example.com" };
  Object.defineProperty(document, "cookie", { get: () => [...jar].map(([key,value]) => `${key}=${value}`).join("; "), set: (value) => { const [pair] = value.split(";"); const [key, val] = pair.split("="); if (value.includes("Max-Age=0")) jar.delete(key); else jar.set(key, val); } });
  const exports = {};
  const serviceIds = JSON.parse(readFileSync(new URL("../src/content/service-identifiers.json", import.meta.url), "utf8"));
  runInNewContext(code, { exports, require: () => ({ default: serviceIds }), window, document, location: { pathname, hostname: "ledgerbyte.io", protocol: "https:", search: "?email=private@example.com" }, URL, URLSearchParams });
  return { api: exports, jar, events, window, document };
}

test("events require an explicit consent even when a tag function exists", () => {
  const { api, jar, events } = environment();
  api.configureAnalytics(true, ["/contact"]);
  assert.equal(api.trackEvent("generate_lead"), false);
  jar.set("ledgerbyte-analytics-consent", "denied");
  assert.equal(api.trackEvent("generate_lead"), false); assert.equal(events.length, 0);
});
test("accepted-enquiry events discard every caller supplied personal field", () => {
  const { api, jar, events } = environment(); jar.set("ledgerbyte-analytics-consent", "granted"); api.configureAnalytics(true, ["/contact"]);
  assert.equal(api.trackEvent("generate_lead", { method: "email", email: "person@example.com", message: "private", company: "private", location: "private", enquiryId: "secret", page_path: "/contact?email=person@example.com", service_slug: "private" }), true);
  assert.deepEqual(events, [["event", "generate_lead", { page_path: "/contact", locale: "en", method: "email" }]]);
});
test("unknown paths and referrer queries cannot expose user input", () => {
  const { api, jar, events } = environment("/private/person@example.com"); jar.set("ledgerbyte-analytics-consent", "granted"); api.configureAnalytics(true, ["/contact"]);
  api.trackEvent("contact_email"); assert.equal(events[0][2].page_path, "/404");
  assert.equal(api.analyticsReferrer("https://example.org/private?q=person@example.com#secret"), "https://example.org");
  assert.equal(api.analyticsReferrer("https://blog.ledgerbyte.io/private?q=secret"), "");
  assert.equal(api.analyticsReferrer("javascript:alert(1)"), "");
});

test("contact events include only recognized market and service selections", () => {
  const { api, jar, events, document } = environment();
  jar.set("ledgerbyte-analytics-consent", "granted");
  api.configureAnalytics(true, ["/contact"]);
  const dataset = { analyticsMarket: "united-states", analyticsService: "accounting-bookkeeping" };
  document.querySelector = (selector) => selector === "main form.accounting-contact-form" ? { dataset } : null;
  api.trackEvent("generate_lead", { method: "email" });
  assert.deepEqual(events[0][2], { page_path: "/contact", locale: "en", market: "us", service_slug: "accounting-bookkeeping", method: "email" });
  dataset.analyticsMarket = dataset.analyticsService = "person@example.com";
  api.trackEvent("contact_whatsapp");
  assert.deepEqual(events[1][2], { page_path: "/contact", locale: "en" });
});
test("campaign clicks and accepted enquiries share only fixed offer IDs", () => {
  for (const id of ["uae-bank-cleanup", "us-cpa-support"]) {
    const path = "/" + id;
    const campaign = environment(path);
    campaign.jar.set("ledgerbyte-analytics-consent", "granted");
    campaign.api.configureAnalytics(true, [path]);
    campaign.api.trackLinkClick(new URL("https://ledgerbyte.io/contact?service=private"), "");
    campaign.api.trackLinkClick(new URL("https://wa.me/123456789?text=private"), "");
    const expected = { page_path: path, locale: "en", offer_id: id };
    assert.deepEqual(campaign.events, [
      ["event", "service_cta_click", expected],
      ["event", "contact_whatsapp", expected],
    ]);

    const { api, jar, document, events } = environment();
    jar.set("ledgerbyte-analytics-consent", "granted");
    api.configureAnalytics(true, ["/contact"]);
    const dataset = { analyticsOffer: id, analyticsService: "accounting-bookkeeping" };
    document.querySelector = selector => selector === "main form.accounting-contact-form" ? { dataset } : null;
    api.trackEvent("generate_lead", { method: "email" });
    assert.deepEqual(events[0][2], {
      page_path: "/contact", locale: "en", service_slug: "accounting-bookkeeping", offer_id: id, method: "email",
    });
    dataset.analyticsOffer = "private@example.com";
    api.trackEvent("contact_form_start", { offer_id: "private@example.com" });
    assert.deepEqual(events[1][2], { page_path: "/contact", locale: "en", service_slug: "accounting-bookkeeping" });
  }
});

test("only an opted-in click on the configured calendar emits booking_click, never a lead", () => {
  const path = "/build-your-finance-department";
  const { api, jar, events } = environment(path);
  const booking = "https://calendar.app.google/example";
  api.configureAnalytics(true, [path]);
  api.trackLinkClick(new URL(booking), booking);
  jar.set("ledgerbyte-analytics-consent", "granted");
  api.trackLinkClick(new URL(booking + "-other"), booking);
  api.trackLinkClick(new URL(booking), booking);
  api.revokeAnalytics();
  api.trackLinkClick(new URL(booking), booking);
  assert.deepEqual(events, [["event", "booking_click", { page_path: path, locale: "en" }]]);
});

test("AI referrals identify a known source without conversation paths or arbitrary subdomains", () => {
  const { api, jar, events } = environment(); jar.set("ledgerbyte-analytics-consent", "granted"); api.configureAnalytics(true, ["/contact"]);
  assert.equal(api.classifyAiReferrer("https://chatgpt.com.attacker.example/"), null);
  assert.equal(api.classifyAiReferrer("https://private.chatgpt.com/c/secret").hostname, "chatgpt.com");
  api.trackEvent("ai_referral_session");
  assert.deepEqual(events[0][2], { page_path: "/contact", locale: "en", ai_source: "chatgpt", referral_host: "chatgpt.com" });
});
test("withdrawing consent stops subsequent events and removes analytics cookies", () => {
  const { api, jar, events, window } = environment(); jar.set("ledgerbyte-analytics-consent", "granted"); jar.set("_ga", "sample"); jar.set("_ga_QVGSMZ73D1", "sample"); api.configureAnalytics(true, ["/contact"]);
  api.revokeAnalytics("G-QVGSMZ73D1");
  assert.equal(api.trackEvent("generate_lead"), false); assert.equal(events.length, 0); assert.equal(jar.has("_ga"), false); assert.equal(jar.has("_ga_QVGSMZ73D1"), false); assert.equal(window["ga-disable-G-QVGSMZ73D1"], true);
});

test("project calls and forms record only an approved offer and page after consent", () => {
  const { api, jar, events } = environment("/finance");
  api.configureAnalytics(true, ["/finance"]);
  const booking = "https://calendar.app.google/example";
  api.trackLinkClick(new URL(booking), booking, "part-time-cfo");
  assert.equal(events.length, 0);
  jar.set("ledgerbyte-analytics-consent", "granted");
  api.trackLinkClick(new URL(booking), booking, "part-time-cfo");
  api.trackLinkClick(new URL("https://wa.me/123?text=private"), booking, "uae-e-invoicing-readiness");
  api.trackLinkClick(new URL("https://ledgerbyte.io/contact?service=private"), booking, "year-end-close-2027-budget");
  api.trackLinkClick(new URL(booking), booking, "private@example.com");
  assert.deepEqual(events.map(([, name, fields]) => [name, fields.page_path, fields.offer_id]), [
    ["booking_click", "/finance", "part-time-cfo"],
    ["contact_whatsapp", "/finance", "uae-e-invoicing-readiness"],
    ["service_cta_click", "/finance", "year-end-close-2027-budget"],
    ["booking_click", "/finance", undefined],
  ]);
  assert.doesNotMatch(JSON.stringify(events), /private|123/);
});

test("events enquiries distinguish clicks, accepted submissions and delivery failures", () => {
  const path = "/cfo-for-events-companies";
  const { api, jar, events } = environment(path);
  api.configureAnalytics(true, [path]);
  const booking = "https://calendar.app.google/example";
  api.trackEvent("contact_form_failed");
  assert.equal(events.length, 0);
  jar.set("ledgerbyte-analytics-consent", "granted");
  api.trackLinkClick(new URL(booking), booking);
  api.trackLinkClick(new URL("https://wa.me/123?text=private"), booking);
  api.trackEvent("contact_form_start");
  api.trackEvent("contact_form_failed", { message: "private" });
  api.trackEvent("generate_lead", { method: "email" });
  assert.deepEqual(events.map(([, name]) => name), ["booking_click", "contact_whatsapp", "contact_form_start", "contact_form_failed", "generate_lead"]);
  for (const [, , fields] of events) {
    assert.equal(fields.page_path, path);
    assert.equal(fields.offer_id, "cfo-for-events-companies");
  }
  assert.doesNotMatch(JSON.stringify(events), /private|123/);
});
