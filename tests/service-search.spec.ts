import { expect, test } from "@playwright/test";

for (const path of ["/", "/finance/services"]) {
  test(`regional searches, prices and campaign offers reach the right destination at ${path}`, async ({ page }) => {
    await page.goto(path);
    if (path === "/") await page.locator("#offers a[href='/finance/services']").click();
    const search = page.getByRole("searchbox");
    const results = page.locator(".accounting-service-results");
    const first = results.locator("h3 a").first();
    for (const [term, href] of [
      ["Dubai VAT return", "/uae-vat"],
      ["VAT return from AED 750 per return", "/uae-vat"],
      ["UK bookkeeping", "/regions/united-kingdom"],
      ["AED 500", "/uae-bank-cleanup"],
      ["bank clean-up", "/uae-bank-cleanup"],
      ["accountant", "/finance/services/accounting-bookkeeping"],
      ["KSA bookkeeping", "/finance/services/accounting-bookkeeping"],
      ["Saudi Arabia bookkeeping", "/finance/services/accounting-bookkeeping"],
      ["CPA", "/us-cpa-support"],
      ["tax season overflow", "/us-cpa-support"],
      ["paid pilot", "/us-cpa-support"],
    ]) {
      await search.fill(term);
      await expect(first).toHaveAttribute("href", href);
      await expect(page.getByText("No matching services")).toHaveCount(0);
    }
    const chat = new URL((await results.locator("a[href^='https://wa.me/']").first().getAttribute("href"))!);
    expect(chat.searchParams.get("text")).toContain("US CPA Firm Support");
    expect(chat.searchParams.get("text")).toContain("United States");

    for (const term of ["bookkeeping price", "bookkeeping Dubai AED 750", "Dubai accountant", "cost of bookkeeping"]) {
      await search.fill(term);
      await expect(first).toHaveAttribute("href", /^\/contact\?service=SME%20Accounting/);
      await expect(results.getByText("Estimate my monthly fee")).toHaveAttribute("href", "/build-your-finance-department#builder");
    }
    for (const term of ["AED 5000", "KSA bookkeeping AED 750", "Dubai paid pilot"]) {
      await search.fill(term);
      await expect(page.getByText("No matching services")).toBeVisible();
    }
    await search.fill("AED 500");
    await page.getByLabel("Service category").selectOption("Saudi Arabia");
    await expect(page.getByText("No matching services")).toBeVisible();
    await page.getByLabel("Service category").selectOption("Finance Operations");
    await expect(first).toHaveAttribute("href", "/uae-bank-cleanup");
  });
}
