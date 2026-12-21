import { expect, test } from "@playwright/test";
import accounting from "../src/content/accounting.json";

test("@nojs all finance discussions open WhatsApp with the corresponding public service", async ({ page }) => {
  test.setTimeout(100_000);
  const number = "https://wa.me/971561371569";
  let discussions = 0;
  function checkDraft(href: string, topic: string) {
    const draft = new URL(href);
    expect(draft.origin + draft.pathname).toBe(number);
    expect(draft.searchParams.get("text")).toContain(topic);
    discussions++;
  }
  await page.goto("/finance/services");
  for (const item of await page.locator("[data-service-card]").all()) {
    checkDraft((await item.locator('a[aria-label^="Discuss"]').getAttribute("href"))!, (await item.locator("h3").textContent())!);
  }
  expect(discussions).toBe(24);
  for (const { slug, title } of accounting.services) {
    await page.goto(`/finance/services/${slug}`);
    const cta = page.locator('.accounting-detail-hero a[href^="https://wa.me/"]').first();
    const href = (await cta.getAttribute("href"))!;
    checkDraft(href, slug === "fractional-cfo-advisory" ? "Part-time CFO" : title);
    if (slug === "payroll-wps-management") {
      const links = page.locator("main a").filter({ hasText: "Discuss your payroll process" });
      await expect(links).toHaveCount(3);
      for (const link of await links.all()) await expect(link).toHaveAttribute("href", href);
    }
  }
  await page.goto("/finance");
  checkDraft((await page.getByRole("link", { name: "Discuss your requirements", exact: true }).getAttribute("href"))!, "accounting, tax or finance support");
  expect((await page.goto("/about/team/amir-ilyas"))?.status()).toBe(404);
});

test("the homepage links to three offers and keeps detailed search in the directory", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("[data-service-card]")).toHaveCount(0);
  await expect(page.locator("#offers .accounting-offer-overview")).toHaveCount(3);
  await page.locator("#offers a[href='/finance/services']").click();
  await expect(page.getByRole("searchbox")).toBeVisible();
});

test("the full catalogue stays searchable and keyboard focus wins over hover", async ({ page }) => {
  await page.goto("/finance/services", { waitUntil: "networkidle" });
  await expect(page.locator("[data-service-card]")).toHaveCount(24);
  await expect(page.locator("[data-service-flashcards]")).toHaveCount(5);
  const deck = page.getByRole("group", { name: "Finance Operations", exact: true });
  const summaries = deck.locator("summary");
  await summaries.first().focus();
  await page.keyboard.press("End");
  await expect(summaries.last()).toBeFocused();
  await page.keyboard.press("Space");
  await expect(deck.locator("details[open]")).toHaveAttribute("data-service-slug", "accounts-payable");
  const link = deck.locator("details[open]").getByRole("link", { name: /^Explore/ });
  await link.focus();
  if ((page.viewportSize()?.width ?? 0) > 1100) {
    await summaries.first().hover();
    await expect(link).toBeFocused();
    await expect(deck.locator("details[open]")).toHaveAttribute("data-service-slug", "accounts-payable");
  }
  await page.getByRole("searchbox").fill("registration");
  await expect(page.getByRole("link", { name: "UAE VAT Registration", exact: true }).and(page.locator("main h3 a"))).toHaveAttribute("href", "/finance/services/vat-registration");
  await expect(page.locator("main [data-service-flashcards]")).toHaveCount(0);
  await page.getByRole("searchbox").fill("");
  await page.getByLabel("Service category").selectOption("Saudi Arabia");
  await expect(page.locator("[data-service-card]")).toHaveCount(3);
  await expect(page.locator("[data-service-flashcards]")).toHaveCount(1);
});

test("catalogue searches distinguish monthly bookkeeping from one-off VAT filing", async ({ page }) => {
  await page.goto("/finance/services");
  const search = page.getByRole("searchbox");
  const results = page.locator(".accounting-service-results li");
  for (const term of ["Dubai bookkeeping", "bookkeeper Dubai", "QuickBooks", "Xero", "Zoho Books", "bookkeeping"]) {
    await search.fill(term);
    await expect(results.first().locator("h3 a")).toHaveAttribute("href", "/finance/services/accounting-bookkeeping");
  }
  await search.fill("VAT");
  await expect(results.first().locator("h3 a")).toHaveAttribute("href", "/uae-vat");
  await search.fill("AED 750");
  await expect(results).toHaveCount(2);
  const monthly = results.filter({ hasText: "From AED 750 / month" });
  await expect(monthly.locator("h3 a")).toHaveText("SME Accounting + VAT Filing");
  await expect(monthly.locator("h3 a")).toHaveAttribute("href", /^\/contact\?service=SME%20Accounting/);
  const filing = results.filter({ hasText: "From AED 750 / return" });
  await expect(filing.locator("h3 a")).toHaveAttribute("href", "/uae-vat");
  await page.getByLabel("Service category").selectOption("UAE Tax & Formation");
  await expect(results).toHaveCount(1);
  await expect(filing).toBeVisible();
  await search.fill("AED 1,000");
  await expect(results.locator("h3 a")).toHaveAttribute("href", "/finance/services/corporate-tax-filing");
});

for (const path of ["/", "/finance/services"]) {
  test(`plain-language searches via ${path} survive a return from a selected service`, async ({ page }) => {
    await page.goto(path);
    if (path === "/") await page.locator("#offers a[href='/finance/services']").click();
    const search = page.getByRole("searchbox");
    const titles = page.locator(".accounting-service-results h3 a");
    for (const [term, destination] of [
      ["bookkeeper", "/finance/services/accounting-bookkeeping"],
      ["cashflow", "/finance/services/cash-flow-working-capital"],
      ["CFO services", "/finance/services/fractional-cfo-advisory"],
    ]) {
      await search.fill(term);
      await expect(titles.first()).toHaveAttribute("href", destination);
    }
    const category = page.getByLabel("Service category");
    await category.selectOption("Reporting & Advisory");
    const result = titles.first();
    await result.scrollIntoViewIfNeeded();
    await result.focus();
    const top = (await result.boundingBox())!.y;
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/finance\/services\/fractional-cfo-advisory$/);
    await page.goBack();
    await expect(search).toHaveValue("CFO services");
    await expect(category).toHaveValue("Reporting & Advisory");
    await expect(result).toBeFocused();
    await expect.poll(async () => Math.abs((await result.boundingBox())!.y - top)).toBeLessThan(3);
    expect(new URL(page.url()).search).toBe("");
  });
}

test("returning twice keeps a category card open under a stationary pointer", async ({ page }) => {
  await page.goto("/finance/services");
  const category = page.getByLabel("Service category");
  await category.selectOption("Reporting & Advisory");
  const card = page.locator('[data-service-slug="fractional-cfo-advisory"]');
  if ((await card.getAttribute("open")) === null) await card.locator("summary").click();
  const result = card.getByRole("link", { name: /^Explore/ });
  await result.click();
  for (let visit = 0; visit < 2; visit++) {
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Part-time CFO services in Dubai and the UAE");
    await page.goBack();
    await expect(category).toHaveValue("Reporting & Advisory");
    await expect(card).toHaveAttribute("open", "");
    await expect(result).toBeFocused();
    if (visit === 0) await page.goForward();
  }
});

test("touch layouts stack the same cards and open them by tapping", async ({ page }) => {
  test.skip((page.viewportSize()?.width ?? 0) > 1100, "Desktop uses horizontal cards");
  await page.goto("/finance/services");
  const deck = page.locator("[data-service-flashcards]").first();
  const cards = deck.locator("details");
  await expect(deck).toHaveCSS("display", "grid");
  await cards.nth(2).locator("summary").click();
  await expect(cards.nth(2)).toHaveAttribute("open", "");
  await expect(deck.locator("details[open]")).toHaveCount(1);
  await expect(cards.nth(2).locator("h3")).toHaveCSS("writing-mode", "horizontal-tb");
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
});

test("@reduced cards still switch with no animated expansion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/finance/services", { waitUntil: "networkidle" });
  const deck = page.locator("[data-service-flashcards]").first();
  for (const index of [1, 4, 7, 0]) {
    await deck.locator("summary").nth(index).hover();
    await expect(deck.locator("details[open]")).toHaveAttribute("data-service-slug", await deck.locator("details").nth(index).getAttribute("data-service-slug") as string);
    expect(await deck.evaluate((element) => element.getAnimations({ subtree: true }).length)).toBe(0);
  }
});

test("@nojs native flashcards remain expandable and retain all service routes", async ({ page }) => {
  await page.goto("/finance/services");
  const deck = page.locator("[data-service-flashcards]").first();
  await deck.locator("summary").nth(1).click();
  await deck.locator("summary").first().click();
  await expect(deck.locator("details[open]")).toHaveAttribute("data-service-slug", "accounting-bookkeeping");
  await deck.locator("details[open]").getByRole("link", { name: /^Explore/ }).click();
  await expect(page).toHaveURL(/\/finance\/services\/accounting-bookkeeping$/);
  await page.goto("/finance/services");
  await expect(page.locator("[data-service-card]")).toHaveCount(24);
  const last = page.locator("[data-service-card]").last();
  await last.locator("summary").click();
  const explore = last.getByRole("link", { name: /^Explore/ });
  await expect(explore).toHaveAttribute("href", "/finance/services/zatca-filing");
  await expect(explore).toBeVisible();
  await expect(last.getByRole("link", { name: /^Discuss/ })).toHaveAttribute("href", /^https:\/\/wa\.me\/971561371569\?text=.*ZATCA%20Filing%20Support.*Saudi%20Arabia/);
});
