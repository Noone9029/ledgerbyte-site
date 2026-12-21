import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { campaigns } from "../src/content/campaigns";
import { accountingServices, serviceContactHref } from "../src/content/accounting";

for (const [path, campaign] of Object.entries(campaigns)) {
  test(`${path} is linked from its market and carries the brief into the enquiry`, async ({ page }) => {
    await page.goto(campaign.marketPath);
    await page.locator(`main a[href="${path}"]`).first().click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(campaign.heading);
    await expect(page.locator("main")).toContainText(campaign.privacy);
    const chat = await page.locator('main a[href^="https://wa.me/"]').getAttribute("href");
    const draft = new URL(chat!).searchParams.get("text");
    expect(draft).toContain(campaign.service);
    expect(draft).toContain(campaign.market);
    for (const prompt of campaign.prompts) expect(draft).toContain(prompt);
    const contact = serviceContactHref(campaign.service, campaign.market);
    await expect(page.locator("header .accounting-header-cta")).toHaveText(/Book a 15-minute call/);
    await expect(page.locator("footer .accounting-footer-lead a.button")).toHaveAttribute("href", contact);
    await expect(page.locator("a.floating-whatsapp")).toHaveAttribute("href", chat!);
    await expect(page.locator('footer a[href^="https://wa.me/"]')).toHaveAttribute("href", chat!);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
    const checks = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
    expect(checks.violations.filter(v => ["serious", "critical"].includes(v.impact ?? ""))).toEqual([]);
    await page.getByRole("link", { name: campaign.action }).click();
    await expect(page.getByLabel("Support you need")).toHaveValue(campaign.service);
    await expect(page.getByLabel("Business location")).toHaveValue(campaign.market);
    await expect(page.locator("a.floating-whatsapp")).toHaveAttribute("href", chat!);
    await expect(page.locator("form.accounting-contact-form")).toHaveAttribute("data-analytics-offer", path.slice(1));
    const message = page.getByLabel("What would you like help with?");
    await expect(message).toHaveAccessibleDescription(`${campaign.request} ${campaign.privacy}`);
    await expect(message).toHaveAttribute("placeholder", campaign.prompts.join("\n"));
    await message.fill("Private text for the form only");
    await page.getByLabel("Business location").fill("Private location");
    const currentDraft = await page.locator("a.floating-whatsapp").getAttribute("href");
    expect(decodeURIComponent(currentDraft!)).not.toContain("Private");
    await page.getByLabel("Support you need").selectOption("Accounting & Bookkeeping");
    await expect(page.locator("#enquiry-campaign-hint")).toHaveCount(0);
    await expect(page.locator("form.accounting-contact-form")).not.toHaveAttribute("data-analytics-offer");
    await expect(message).toHaveValue("Private text for the form only");
    await expect(page.locator("a.floating-whatsapp")).not.toHaveAttribute("href", /Accounting%20software/);
  });

  test(`@nojs ${path} header and footer preserve service, market and draft prompts`, async ({ page }) => {
    await page.goto(path);
    const contact = serviceContactHref(campaign.service, campaign.market);
    await expect(page.locator("header .accounting-header-cta")).toHaveAttribute("href", "https://calendar.app.google/iiXfgRSfJQorNTiD8");
    const footer = page.locator("footer .accounting-footer-lead a.button");
    await expect(footer).toHaveAttribute("href", contact);
    await footer.click();
    await expect(page.locator("main a.floating-whatsapp")).toHaveAttribute("href", /^https:\/\/wa\.me\//);
    const chat = await page.locator("main a.floating-whatsapp").getAttribute("href");
    const draft = new URL(chat!).searchParams.get("text");
    for (const field of [campaign.service, campaign.market, ...campaign.prompts]) expect(draft).toContain(field);
  });
}

test("@nojs service and regional shortcuts keep the original WhatsApp draft", async ({ page }) => {
  test.setTimeout(120000);
  for (const path of ["/uae-vat", "/year-end-close-2027-budget", "/uae-e-invoicing-readiness", "/regions/united-states", "/regions/uae",
    ...accountingServices.map(service => "/finance/services/" + service.slug)]) {
    await page.goto(path, { waitUntil: "domcontentloaded" });
    const primary = page.locator('.accounting-detail-hero a[href^="https://wa.me/"]').first();
    const href = (await primary.getAttribute("href"))!;
    expect(new URL(href).searchParams.get("text"), path).toBeTruthy();
    await expect(page.locator("a.floating-whatsapp"), path).toHaveAttribute("href", href);
    await expect(page.locator('footer a[href^="https://wa.me/"]'), path).toHaveAttribute("href", href);
  }
});

test("company and founder profiles reflect the LinkedIn company details", async ({ page }) => {
  await page.goto("/about");
  await expect(page.locator("main")).toContainText("founded LedgerByte in 2025");
  await expect(page.locator("main")).toContainText("2–10 employees");
  const nodes = (await page.locator('script[type="application/ld+json"]').allTextContents())
    .flatMap(script => JSON.parse(script)["@graph"] ?? []);
  expect(nodes.find(node => node["@id"]?.endsWith("/#organization"))).toMatchObject({
    foundingDate: "2025",
    numberOfEmployees: { minValue: 2, maxValue: 10 },
  });
  await page.goto("/about/team/haider-ali");
  await expect(page.locator("main")).toContainText("CFO of CAB Sports");
});
