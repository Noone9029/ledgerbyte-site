import { expect, test } from "@playwright/test";

test("@nojs payroll handover downloads the five displayed steps and blank sign-off fields", async ({ page, request }) => {
  await page.goto("/finance/services/payroll-wps-management#payroll-handover");
  const workflow = page.locator("#payroll-handover");
  const steps = workflow.getByRole("listitem");
  await expect(steps).toHaveCount(5);
  await expect(steps.filter({ hasText: "Hand over the pack" })).toContainText("Employer’s authorized approver");
  const download = workflow.getByRole("link", { name: "Download payroll checklist (CSV)" });
  await expect(download).toHaveAttribute("download", "");
  const file = await request.get((await download.getAttribute("href"))!);
  expect(file.status()).toBe(200);
  expect(file.headers()["content-disposition"]).toContain("payroll-handover-checklist.csv");
  expect(file.headers()["x-robots-tag"]).toContain("noindex");
  const csv = await file.text();
  expect(csv).toContain('"Named owner","Due date","Status","Exception reference"');
  for (const step of await steps.all()) {
    const columns = await step.locator("strong,small,span").allTextContents();
    expect(csv).toContain([...columns, "", "", "", ""].map(value => '"' + value.replaceAll('"', '""') + '"').join(","));
  }
});

test("sample workpapers download the records displayed on each service", async ({ page, request, isMobile }) => {
  const services = [
    "payroll-wps-management", "finance-department-outsourcing", "fractional-controller", "budgeting-forecasting", "financial-reporting-mis",
    "accounts-payable", "accounts-receivable", "corporate-tax-filing", "internal-audit", "external-audit",
  ];
  for (const slug of services) {
    await page.goto(`/finance/services/${slug}#sample-deliverable`);
    const sample = page.locator("#sample-deliverable");
    const link = sample.getByRole("link", { name: /Download sample/ });
    const file = await link.getAttribute("href");
    expect(file).toMatch(/^\/samples\/[a-z-]+\.csv$/);
    const response = await request.get(file!);
    expect(response.ok()).toBeTruthy();
    expect(response.headers()["content-disposition"]).toMatch(/^attachment;/);
    const labels = await sample.locator('tbody th[scope="row"]').allTextContents();
    expect(labels.length).toBeGreaterThan(0);
    const csv = await response.text();
    for (const label of labels) expect(csv).toContain(`"${label}"`);
    if (isMobile) {
      const contentRight = await sample.locator("table").evaluate(table => table.getBoundingClientRect().right);
      const whatsapp = await page.locator(".floating-whatsapp").boundingBox();
      expect(contentRight, slug).toBeLessThan(whatsapp!.x);
    }
    if (slug === "payroll-wps-management") {
      await expect(sample.getByRole("row", { name: "This month 128,000" })).toBeVisible();
      expect(csv).toContain('"This month","128000"');
    }
    if (slug === "accounts-receivable") {
      const download = page.waitForEvent("download");
      await link.click();
      expect((await download).suggestedFilename()).toBe("ledgerbyte-illustrative-receipt-allocation.csv");
    }
  }
  expect((await request.get("/samples/unknown.csv")).status()).toBe(404);
});

test("each worked example loads its own illustration at the example section", async ({ page }) => {
  const examples = [
    ["/", "worked-example", "receipt-matching"],
    ["/insights/profit-and-cash", "section-6", "delayed-collection"],
    ["/insights/month-end-close", "section-6", "insurance-prepayment"],
    ["/insights/vat-records", "section-4", "vat-reconciliation"],
    ["/finance/services/accounting-bookkeeping", "section-5", "receipt-matching"],
    ["/finance/services/accounting-automation-systems", "section-5", "processor-settlement"],
    ["/finance/services/cash-flow-working-capital", "section-4", "cash-timing"],
    ["/finance/services/financial-reporting-mis", "section-5", "margin-erosion"],
    ["/finance/services/budgeting-forecasting", "section-5", "forecast-sensitivity"],
    ["/finance/services/payroll-wps-management", "section-6", "payroll-variance"],
    ["/finance/services/fractional-cfo-advisory", "section-4", "hiring-break-even"],
    ["/finance/services/tax-vat-compliance", "section-5", "tax-adjustment"],
  ];
  for (const [path, anchor, artwork] of examples) {
    await page.goto(`${path}#${anchor}`);
    const illustration = page.locator(`section[id="${anchor}"] img[src*="${artwork}.webp"]`);
    await illustration.scrollIntoViewIfNeeded();
    await expect(illustration, artwork).toBeVisible();
    await expect.poll(() => illustration.evaluate(el => (el as HTMLImageElement).naturalWidth), { message: artwork }).toBeGreaterThan(0);
  }
});

test("the homepage separates monthly bookkeeping from one-off tax returns and preselects the SME offer", async ({ page }) => {
  await page.goto("/");
  const hero = page.locator(".accounting-home-hero");
  const review = hero.locator('img[src*="uae-bookkeeping-review.webp"]');
  await expect(review).toBeVisible();
  await expect.poll(() => review.evaluate(img => (img as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  await expect(hero.locator("h1")).toHaveText("Bookkeeping and VAT, handled by one team.");
  await expect(hero).toContainText("From AED 750 a month");
  await expect(hero).toContainText("15 team hours included");
  await expect(hero).toContainText("Before tax");
  await expect(hero.getByRole("link", { name: "Estimate my monthly fee" }))
    .toHaveAttribute("href", "/build-your-finance-department#builder");
  await expect(hero.getByRole("link", { name: "I only need a tax return" })).toHaveAttribute("href", "#filing");
  await expect(hero.getByRole("link", { name: "Read our Trustpilot reviews" }))
    .toHaveAttribute("href", "https://www.trustpilot.com/review/ledgerbyte.io");
  await expect(page.locator(".accounting-home-offer")).toHaveCount(3);
  const offers = page.locator("#offers");
  await expect(offers.locator(".accounting-home-offer details[open]")).toHaveCount(0);
  const monthly = offers.locator(".accounting-home-offer").filter({ has: page.getByRole("heading", { name: "Bookkeeping + VAT", exact: true }) });
  await expect(monthly.locator(".accounting-offer-price")).toContainText(/AED 750\s*a month/);
  await expect(monthly.locator(".accounting-offer-fit")).toContainText("15 hours of bookkeeping, senior review and admin support");
  const vat = offers.locator("#filing");
  await expect(vat.getByRole("heading", { name: "VAT return", exact: true })).toBeVisible();
  await expect(vat.locator(".accounting-offer-price")).toContainText(/AED 750\s*per return/);
  await expect(vat.locator(".accounting-offer-fit")).toContainText("one VAT period");
  await expect(offers.locator(".accounting-offer-price").last()).toContainText(/AED 1,000\s*per return/);
  await expect(page.locator("#worked-example")).toContainText("Customer receipts");
  await expect(page.locator("#worked-example")).toContainText("Loan principal repaid");
  await expect(page.locator(".accounting-home-pillars > article")).toHaveCount(4);
  expect(await page.locator("#main-content > section").evaluateAll(sections => sections.map(section =>
    section.getAttribute("data-home-section") ?? (section.classList.contains("accounting-faq") ? "faq" : "unknown"),
  ))).toEqual(["hero", "offers", "worked-example", "finance-services", "catalogue", "process", "team", "guides", "faq", "contact"]);
  await expect(page.locator(".accounting-home-process-steps > li")).toHaveCount(5);
  await expect(page.locator(".accounting-home-process-steps > li").last()).toBeVisible();
  await expect(page.locator(".accounting-featured [data-service-flashcards] > details")).toHaveCount(8);
  await offers.locator(".accounting-offer-overview").first().click();
  await expect(page.getByLabel("Support you need")).toHaveValue("SME Accounting + VAT Filing");
  await expect(page.getByLabel("Business location")).toHaveValue("United Arab Emirates");
});

test("@nojs market and advisory links preserve the visitor's intended service", async ({ page }) => {
  for (const [market, name, country, service] of [
    ["uae", "Discuss monthly support", "United Arab Emirates", "SME Accounting + VAT Filing"],
    ["united-states", "Request a US bookkeeping quote", "United States", "Accounting & Bookkeeping"],
  ]) {
    await page.goto(`/regions/${market}`);
    const link = page.getByRole("link", { name, exact: true });
    const url = new URL((await link.getAttribute("href"))!, page.url());
    expect(url.pathname).toBe("/contact");
    expect(url.searchParams.get("market")).toBe(country);
    expect(url.searchParams.get("service")).toBe(service);
    expect(url.hash).toBe("#enquiry-heading");
  }
  for (const slug of ["fractional-controller", "fractional-cfo-advisory", "finance-department-outsourcing"]) {
    await page.goto(`/finance/services/${slug}`);
    const hero = page.locator(".accounting-detail-hero");
    await expect(hero.getByRole("link", { name: "Book a 15-minute virtual coffee with Haider" }))
      .toHaveAttribute("href", "https://calendar.app.google/iiXfgRSfJQorNTiD8");
    await expect(hero.locator('a[href^="https://wa.me/"]').first()).toBeVisible();
  }
});

test("a scoped enquiry form keeps the offer in its draft until the visitor selects another service", async ({ page }) => {
  const query = new URLSearchParams({ service: "SME Accounting & Tax Management", market: "United Arab Emirates" });
  await page.goto(`/contact?${query}#enquiry-heading`);
  const service = page.getByLabel("Support you need");
  await expect(service).toHaveValue("SME Accounting + VAT Filing");
  await expect(page.getByLabel("Business location")).toHaveValue("United Arab Emirates");
  await expect(page.locator("#enquiry-offer-scope")).toContainText("Monthly bookkeeping, senior review and UAE VAT filing");
  const whatsapp = page.locator("a.floating-whatsapp");
  await expect(whatsapp).toHaveCount(1);
  const draft = decodeURIComponent((await whatsapp.getAttribute("href"))!);
  expect(draft).toContain("SME Accounting + VAT Filing");
  expect(draft).toContain("Monthly bookkeeping, senior review and UAE VAT filing");
  expect(draft).toContain("United Arab Emirates");
  await service.selectOption("Accounting Automation & Systems");
  await expect(page.locator("#enquiry-offer-scope")).toHaveCount(0);
  await expect(whatsapp).toHaveAttribute("href", /Accounting%20Automation/);
  await expect(whatsapp).not.toHaveAttribute("href", /SME/);
});

test("homepage catalogue filters service scopes and restores all services after an empty search", async ({ page }) => {
  await page.goto("/");
  const search = page.getByRole("searchbox", { name: "Search all 22 services", exact: true });
  await expect(page.locator("#home-result-count")).toHaveText("8 featured services");
  await search.fill("corporate tax filing");
  await expect(page.locator(".accounting-service-results h3 a").first()).toHaveAttribute("href", "/finance/services/corporate-tax-filing");
  await search.fill("no-matching-finance-scope");
  await expect(page.locator("#home-result-count")).toHaveText("0 services");
  await page.getByRole("button", { name: "Clear filters" }).click();
  await expect(page.locator("#home-result-count")).toHaveText("8 featured services");
  await expect(search).toBeFocused();
});

test("@nojs mobile contents links reach service and guide sections directly from the introduction", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const [path, heading] of [
    ["/finance/services/accounting-bookkeeping", "What you receive"],
    ["/insights/profit-and-cash", "Build the bridge from profit to cash"],
  ]) {
    await page.goto(path);
    const contents = page.locator("details.accounting-toc-compact");
    await expect(contents).toBeVisible();
    await expect(page.locator(".accounting-toc-wide")).toBeHidden();
    await contents.locator("summary").click();
    await contents.getByRole("link", { name: heading, exact: true }).click();
    await expect(page.getByRole("heading", { name: heading, exact: true })).toBeInViewport();
  }
});

test("the homepage and full catalogue find the offers visitors are sold", async ({ page }) => {
  for (const path of ["/", "/finance/services"]) {
    await page.goto(path);
    const search = page.getByRole("searchbox", { name: path === "/" ? "Search all 22 services" : "Find your service" });
    for (const [term, destination] of [
      ["accounting automation", "/finance/services/accounting-automation-systems"],
      ["automate", "/finance/services/accounting-automation-systems"],
      ["overdue invoices", "/finance/services/accounts-receivable"],
      ["supplier bills", "/finance/services/accounts-payable"],
      ["supplier payments", "/finance/services/accounts-payable"],
      ["tax return", "/finance/services/corporate-tax-filing"],
      ["cfo fractional", "/finance/services/fractional-cfo-advisory"],
      ["KSA VAT", "/finance/services/ksa-vat"],
      ["VAT registration", "/finance/services/vat-registration"],
      ["VAT", "/uae-vat"],
      ["quarterly VAT", "/uae-vat"],
      ["standalone VAT filing", "/uae-vat"],
      ["VAT returns", "/uae-vat"],
      ["UAE VAT filings", "/uae-vat"],
      ["corporate tax returns", "/finance/services/corporate-tax-filing"],
      ["monthly payroll run", "/finance/services/payroll-wps-management"],
      ["register for corporate tax", "/finance/services/corporate-tax-registration"],
      ["register for VAT", "/finance/services/vat-registration"],
      ["monthly tax compliance services UAE", "/finance/services/tax-vat-compliance"],
      ["outsourced bookkeeping services", "/finance/services/accounting-bookkeeping"],
      ["outsourced accounts receivable services", "/finance/services/accounts-receivable"],
      ["cash flow forecasting services", "/finance/services/cash-flow-working-capital"],
      ["UAE company formation finance support", "/finance/services/uae-company-formation"],
      ["Saudi company formation support", "/finance/services/ksa-company-formation"],
      ["accounts payable automation UAE", "/finance/services/accounting-automation-systems"],
      ["outsourced finance team", "/finance/services/finance-department-outsourcing"],
      ["part time financial controller", "/finance/services/fractional-controller"],
      ["year end close checklist", "/finance/services/month-end-year-end-close"],
      ["A/R", "/finance/services/accounts-receivable"],
      ["A/P", "/finance/services/accounts-payable"],
      ["management reporting services in Dubai", "/finance/services/financial-reporting-mis"],
      ["rolling forecast", "/finance/services/budgeting-forecasting"],
      ["13 week cash flow forecast", "/finance/services/cash-flow-working-capital"],
      ["part time CFO", "/finance/services/fractional-cfo-advisory"],
      ["UAE mainland company setup", "/finance/services/uae-company-formation"],
      ["outsourced internal audit", "/finance/services/internal-audit"],
      ["external audit preparation", "/finance/services/external-audit"],
      ["Saudi company setup", "/finance/services/ksa-company-formation"],
      ["Saudi VAT return preparation", "/finance/services/ksa-vat"],
      ["Saudi withholding tax", "/finance/services/zatca-filing"],
      ["VAT return", "/uae-vat"],
    ]) {
      await search.fill(term);
      await expect(page.locator(".accounting-service-results h3 a").first()).toHaveAttribute("href", destination);
    }
    const chat = new URL((await page.getByRole("link", { name: "Discuss UAE VAT Return Filing", exact: true }).getAttribute("href"))!);
    expect(chat.origin + chat.pathname).toBe("https://wa.me/971561371569");
    expect(chat.searchParams.get("text")).toContain("VAT Return Filing");
    expect(chat.searchParams.get("text")).toContain("United Arab Emirates");
    await search.fill("SME accounting VAT package");
    const packageUrl = new URL((await page.locator(".accounting-service-results h3 a").first().getAttribute("href"))!, page.url());
    expect(packageUrl.pathname).toBe("/contact");
    expect(packageUrl.searchParams.get("service")).toBe("SME Accounting + VAT Filing");
    expect(packageUrl.searchParams.get("market")).toBe("United Arab Emirates");
  }
});

test("@nojs the UAE offer links open a prefilled package enquiry and scoped filing chats", async ({ page }) => {
  await page.goto("/");
  for (const [cta, name, scope] of [
    ["Ask about VAT on WhatsApp", "VAT Return Filing", "Preparation and filing for one UAE VAT return"],
    ["Ask about corporate tax on WhatsApp", "UAE Corporate Tax Return Filing", "Preparation and filing for the agreed corporate tax period."],
  ]) {
    const link = page.locator("#offers").getByRole("link", { name: cta, exact: true });
    const chat = new URL((await link.getAttribute("href"))!);
    expect(chat.origin + chat.pathname).toBe("https://wa.me/971561371569");
    const draft = chat.searchParams.get("text");
    expect(draft).toContain(name);
    expect(draft).toContain(scope);
    expect(draft).toContain("United Arab Emirates");
  }
  const offers = page.locator("#offers");
  const packageLink = await offers.locator(".accounting-offer-overview").first().getAttribute("href");
  await expect(offers.getByRole("link", { name: "Discuss monthly support" })).toHaveAttribute("href", packageLink!);
  await offers.locator(".accounting-offer-overview").first().click();
  await expect(page.getByLabel("Support you need")).toHaveValue("SME Accounting + VAT Filing");
  await expect(page.getByLabel("Business location")).toHaveValue("United Arab Emirates");
});

for (const filing of [
  {
    name: "UAE VAT Return Filing", previousNames: ["VAT Return Filing", "VAT Return Support"], heading: "UAE VAT Return Filing", cardHeading: "VAT return",
    path: "/uae-vat", action: "Ask about VAT on WhatsApp", price: /AED 750\s*\/ return/,
  },
  {
    name: "UAE Corporate Tax Return Filing", previousNames: ["UAE Corporate Tax Review & Filing", "UAE Corporate Tax Filing"],
    heading: "UAE Corporate Tax Return Filing", path: "/finance/services/corporate-tax-filing", cardHeading: "Corporate tax return",
    action: "Ask about corporate tax on WhatsApp", price: /AED 1,000\s*\/ return/,
  },
]) {
  test(`@nojs mobile buyers can request ${filing.name} in WhatsApp`, async ({ page, context }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    const offerLink = page.locator("#offers .accounting-offer-overview").filter({
      has: page.getByRole("heading", { name: filing.cardHeading, exact: true }),
    });
    await offerLink.scrollIntoViewIfNeeded();
    await offerLink.click();
    await expect(page).toHaveURL(url => url.pathname === filing.path);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(filing.heading);
    const lead = page.locator(".accounting-detail-hero .accounting-lead");
    await expect(lead).toContainText(/approv/i);
    await expect(lead).toContainText(/authoriz/i);
    await expect(lead).toContainText(/(?:we|LedgerByte) (?:file|submit)/i);
    await expect(page.locator(".accounting-detail-hero aside")).toContainText(filing.price);
    const heroAction = page.locator(".accounting-detail-hero").getByRole("link", { name: filing.action, exact: true });
    const action = page.locator(".accounting-closing").getByRole("link", { name: filing.action, exact: true });
    await expect(heroAction).toBeVisible();
    await expect(heroAction).toHaveAttribute("href", (await action.getAttribute("href"))!);
    await context.route("https://wa.me/**", route => route.fulfill({ status: 200, contentType: "text/plain", body: "Test handoff" }));
    const [popup] = await Promise.all([page.waitForEvent("popup"), action.click()]);
    const chat = new URL(popup.url());
    expect(chat.origin + chat.pathname).toBe("https://wa.me/971561371569");
    expect(chat.searchParams.get("text")).toContain(filing.name);
    expect(chat.searchParams.get("text")).toContain("United Arab Emirates");
  });

  test(`@nojs legacy enquiry URLs retain the ${filing.name} offer`, async ({ page }) => {
    for (const service of filing.previousNames) {
      const query = new URLSearchParams({ service, market: "United Arab Emirates" });
      await page.goto(`/contact?${query}#enquiry-heading`);
      await expect(page.getByLabel("Support you need")).toHaveValue(filing.name);
      await expect(page.getByLabel("Business location")).toHaveValue("United Arab Emirates");
      const chat = new URL((await page.locator("a.floating-whatsapp").getAttribute("href"))!);
      expect(chat.searchParams.get("text")).toContain(filing.name);
    }
  });
}

test("role-hour inputs stay tappable beside WhatsApp while scrolling", async ({ page }, info) => {
  test.skip(info.project.name !== "mobile-390", "Touch layout");
  for (const [width, height] of [[320, 568], [390, 844], [736, 414], [812, 375], [844, 390], [768, 1024], [820, 1180], [900, 600]]) {
    await page.setViewportSize({ width, height });
    await page.goto("/build-your-finance-department");
    const fields = page.locator("#roles input");
    await expect(fields).toHaveCount(5);
    await fields.nth(2).scrollIntoViewIfNeeded();
    await expect(page.locator("#mobile")).toBeVisible();
    for (const field of await fields.all()) {
      const tappable = await field.evaluate(input => {
        const bubble = document.querySelector(".floating-whatsapp")!.getBoundingClientRect();
        const box = input.getBoundingClientRect();
        window.scrollBy({ top: box.top + box.height / 2 - bubble.top - bubble.height / 2, behavior: "instant" });
        const current = input.getBoundingClientRect();
        return document.elementFromPoint(current.left + current.width / 2, current.top + current.height / 2) === input
          && current.right <= bubble.left;
      });
      expect(tappable).toBe(true);
    }
  }
});

test("finance builder keeps displayed prices and all enquiry channels in sync", async ({ page }) => {
  await page.goto("/build-your-finance-department");
  await expect(page.getByLabel("Industry", { exact: true })).toBeEnabled();
  await expect(page.locator("#monthly-total")).toHaveText("750");
  await expect(page.locator("#hours")).toHaveText("15 hrs / mo");
  await expect(page.locator("#vat-included")).toContainText("VAT filing included");
  await expect(page.locator("#allocated-cost")).toHaveText("595");
  await expect(page.locator("#minimum-adjustment")).toHaveText("155");
  await expect(page.locator("#total")).toHaveText("50.00");
  await expect(page.locator("#savings .comparison").first()).toContainText("28% lower");
  await expect(page.locator("#estimate").getByRole("link", { name: "Read our Trustpilot reviews" }))
    .toHaveAttribute("href", "https://www.trustpilot.com/review/ledgerbyte.io");
  await expect(page.locator("#estimate").getByRole("link", { name: "Book a 15-minute virtual coffee with Haider", exact: true }))
    .toHaveAttribute("href", "https://calendar.app.google/iiXfgRSfJQorNTiD8");
  await page.getByRole("spinbutton", { name: "Senior accountant monthly hours", exact: true }).fill("5");
  await expect(page.locator("#monthly-total")).toHaveText("750");
  await expect(page.locator("#hours")).toHaveText("16 hrs / mo");
  const callbackNumber = page.getByLabel("Callback number", { exact: true });
  for (const channel of ["Email", "WhatsApp", "Phone"]) {
    await page.getByLabel("Preferred contact", { exact: true }).selectOption(channel);
    if (channel === "Phone") {
      await callbackNumber.fill("   ");
      await expect(page.locator("#callback-help")).toBeVisible();
      for (const link of [page.locator("#discuss"), page.locator("a.floating-whatsapp"), page.locator("footer").getByRole("link", { name: "WhatsApp", exact: true })]) {
        await expect(link).toHaveAttribute("href", /#callback-number$/);
      }
      await page.locator("#discuss").click();
      await expect(callbackNumber).toBeFocused();
      await callbackNumber.fill("+1 202-555-0100");
      await expect(page.locator("#callback-help")).toBeHidden();
    }
    const href = (await page.locator("#discuss").getAttribute("href"))!;
    expect(decodeURIComponent(href)).toContain("Payable estimate: AED 750/month before tax.");
    expect(decodeURIComponent(href)).toContain("Allocated role hours: AED 655/month.");
    expect(decodeURIComponent(href)).toContain("Adjustment to reach the minimum: AED 95.");
    expect(decodeURIComponent(href)).toContain("Blended hourly rate: AED 46.88/hr before tax.");
    expect(href.startsWith(channel === "WhatsApp" ? "https://wa.me/971561371569" : "mailto:info@ledgerbyte.io")).toBe(true);
    const reviewUrl = new URL(href);
    const floating = new URL((await page.locator("a.floating-whatsapp").getAttribute("href"))!);
    await expect(page.locator("footer").getByRole("link", { name: "WhatsApp", exact: true })).toHaveAttribute("href", floating.href);
    expect(floating.origin + floating.pathname).toBe("https://wa.me/971561371569");
    expect(floating.searchParams.get("text")).toBe(reviewUrl.searchParams.get(channel === "WhatsApp" ? "text" : "body"));
  }
  await expect(page.getByRole("link", { name: "Request a callback by email" })).toHaveAttribute("href", /%2B1%20202-555-0100/);
  await expect(page.locator("a.floating-whatsapp")).toHaveAttribute("href", /%2B1%20202-555-0100/);
  await page.getByLabel("Preferred contact", { exact: true }).selectOption("WhatsApp");
  await expect(callbackNumber).toBeHidden();
  await expect(page.locator("#discuss")).not.toHaveAttribute("href", /202-555-0100/);
  await expect(page.locator("a.floating-whatsapp")).not.toHaveAttribute("href", /202-555-0100/);
  await page.getByRole("button", { name: "Restore recommended hours" }).click();
  await expect(page.locator("#monthly-total")).toHaveText("750");
});

test("the package minimum stops increasing the estimate once allocated hours reach AED 750", async ({ page }) => {
  await page.goto("/build-your-finance-department");
  await page.getByLabel("Junior accountant monthly hours").fill("11");
  const admin = page.getByLabel("Junior admin support monthly hours");
  await admin.fill("5");
  await expect(page.locator("#allocated-cost")).toHaveText("750");
  await expect(page.locator("#minimum-adjustment-row")).toBeHidden();
  await expect(page.locator("#monthly-total")).toHaveText("750");
  await admin.fill("6");
  await expect(page.locator("#allocated-cost")).toHaveText("775");
  await expect(page.locator("#monthly-total")).toHaveText("775");
  await expect(page.locator("#total")).toHaveText("36.90");
  await expect(page.locator("#minimum-adjustment-row")).toBeHidden();
  await expect(page.locator("#mobile-price")).toHaveText("AED 775 / month");
  const draft = new URL((await page.locator("a.floating-whatsapp").getAttribute("href"))!).searchParams.get("text");
  expect(draft).toContain("Payable estimate: AED 775/month before tax.");
  expect(draft).not.toContain("Adjustment to reach the minimum");
});

test("an exact junior accountant workload does not add a rounding hour", async ({ page }) => {
  await page.goto("/build-your-finance-department");
  await page.locator("#industry").selectOption({ label: "Hospitality & restaurants" });
  await page.locator("#volume").fill("300");
  await page.getByRole("button", { name: "Payroll support", exact: true }).click();
  await expect(page.getByLabel("Junior accountant monthly hours")).toHaveValue("24");
  await expect(page.locator("#monthly-total")).toHaveText("2,070");
});

test("callback drafts require a plausible international phone number across all three links", async ({ page }) => {
  await page.goto("/build-your-finance-department");
  const channel = page.locator("#channel");
  await channel.selectOption("Phone");
  const phone = page.locator("#callback-number");
  const email = page.locator("#discuss");
  const chat = page.locator("a.floating-whatsapp");
  const footer = page.locator("footer").getByRole("link", { name: "WhatsApp", exact: true });
  for (const valid of ["+1 (202) 555-0100", "00971 50 123 4567", "971.50.123.4567"]) {
    await phone.fill(valid);
    await expect(phone).toHaveAttribute("aria-invalid", "false");
    await expect(page.locator("#callback-help")).toBeHidden();
    await expect(email).toHaveAttribute("href", /^mailto:/);
    await expect(chat).toHaveAttribute("href", /^https:\/\/wa\.me\//);
    for (const link of [email, chat, footer]) {
      expect(decodeURIComponent((await link.getAttribute("href"))!)).toContain(valid);
    }
  }
  // A bad edit must also remove the previous valid number from existing links.
  for (const invalid of ["abc", "+1 202-555-0100x", "123", "00000000", "+1+2025550100", "+1234567890123456"]) {
    await phone.fill(invalid);
    await expect(phone).toHaveAttribute("aria-invalid", "true");
    await expect(page.locator("#callback-help")).toBeVisible();
    for (const link of [email, chat, footer]) await expect(link).toHaveAttribute("href", /#callback-number$/);
  }
  await footer.click();
  await expect(phone).toBeFocused();
  await channel.selectOption("Email");
  await expect(email).toHaveAttribute("href", /^mailto:/);
  await expect(chat).toHaveAttribute("href", /^https:\/\/wa\.me\//);
  await expect(footer).toHaveAttribute("href", (await chat.getAttribute("href"))!);
  await expect(email).not.toHaveAttribute("href", /1234567890123456/);
});

test("manual CFO hours are included and the advisory preview matches the optional package", async ({ page }) => {
  await page.goto("/build-your-finance-department");
  const cfo = page.getByLabel("Fractional CFO monthly hours");
  const advisory = page.getByRole("button", { name: "CFO advisory", exact: true });
  const preview = page.locator("#advisory-preview");
  await expect(preview).toBeHidden();
  await cfo.fill("1");
  await expect(page.locator("#monthly-total")).toHaveText("750");
  await expect(page.locator("#cfo-note")).toContainText("already included in your estimate and enquiry");
  await expect(preview).toContainText("add 4 CFO hours and 1 controller hour");
  await expect(preview).toContainText("AED 1,445 a month before tax");
  await expect(advisory).toHaveAttribute("aria-pressed", "false");
  for (const link of [page.locator("#discuss"), page.locator("a.floating-whatsapp")]) {
    const draft = decodeURIComponent((await link.getAttribute("href"))!);
    expect(draft).toMatch(/Fractional CFO . 1 h\/month/);
    expect(draft).toContain("Payable estimate: AED 750/month");
    expect(draft).not.toContain("CFO advisory");
  }
  await advisory.click();
  await expect(page.locator("#cfo-note")).toBeHidden();
  await expect(preview).toBeHidden();
  await expect(cfo).toHaveValue("5");
  await expect(page.getByLabel("Fractional controller monthly hours")).toHaveValue("1");
  await expect(page.locator("#monthly-total")).toHaveText("1,445");
  await advisory.click();
  await expect(cfo).toHaveValue("1");
  await expect(page.locator("#monthly-total")).toHaveText("750");
  await page.locator("#volume").fill("300");
  await expect(preview).toContainText("add 5 CFO hours and 2 controller hours");
  const predicted = (await preview.innerText()).match(/AED ([\d,]+)/)?.[1];
  await advisory.click();
  expect(await page.locator("#monthly-total").innerText()).toBe(predicted);
  await advisory.click();
  await page.locator("#restore").click();
  await expect(preview).toBeHidden();
  await expect(page.locator("#cfo-note")).toBeHidden();
});

test("the advisory preview flags a carried controller reduction and restores only missing hours", async ({ page }) => {
  await page.goto("/build-your-finance-department");
  const payroll = page.getByRole("button", { name: "Payroll support", exact: true });
  const advisory = page.getByRole("button", { name: "CFO advisory", exact: true });
  const preview = page.locator("#advisory-preview");
  const complete = page.locator("#complete-advisory");
  const cfo = page.getByLabel("Fractional CFO monthly hours");
  const controller = page.getByLabel("Fractional controller monthly hours");
  await cfo.fill("1");
  await payroll.click();
  await controller.fill("0");
  await payroll.click();
  await expect(advisory).toHaveAttribute("aria-pressed", "false");
  await expect(page.locator("#monthly-total")).toHaveText("750");
  await expect(preview).toContainText("AED 1,345");
  await expect(preview).toContainText("short by 1 controller hour");
  await expect(preview).toContainText("CFO advisory needs a separate quote");
  await expect(complete).toContainText("AED 1,445/month");
  await complete.click();
  await expect(advisory).toHaveAttribute("aria-pressed", "true");
  await expect(cfo).toHaveValue("5");
  await expect(controller).toHaveValue("1");
  await expect(page.locator("#monthly-total")).toHaveText("1,445");
  await expect(page.locator("#covered-work")).toContainText("CFO advisory");
  await expect(complete).toBeHidden();
  await expect(preview).toBeHidden();
  await expect(page.locator("#scope-note")).toBeHidden();
  // Restoring an active advisory selection must also retain non-advisory edits.
  const senior = page.getByLabel("Senior accountant monthly hours");
  await senior.fill("6");
  await controller.fill("0");
  await expect(complete).toContainText("AED 1,565/month");
  await complete.click();
  await expect(senior).toHaveValue("6");
  await expect(controller).toHaveValue("1");
  for (const link of [page.locator("#discuss"), page.locator("a.floating-whatsapp")]) {
    const draft = decodeURIComponent((await link.getAttribute("href"))!);
    expect(draft).toContain("Payable estimate: AED 1,565/month");
    expect(draft).not.toContain("Requested work needing a quote");
  }
});

test("fractional role edits match the total and drafts before blur", async ({ page }) => {
  await page.goto("/build-your-finance-department");
  const cfo = page.getByLabel("Fractional CFO monthly hours");
  await cfo.fill("1.5");
  await expect(cfo).toHaveValue("2");
  await expect(page.locator("#monthly-total")).toHaveText("895");
  await expect(page.locator("#mix")).toContainText("2 h × AED 150/hr");
  for (const link of [page.locator("#discuss"), page.locator("a.floating-whatsapp")]) {
    expect(decodeURIComponent((await link.getAttribute("href"))!)).toContain("Payable estimate: AED 895/month");
  }
});

test("clearing pay after a reset does not restore a discarded salary from the previous page load", async ({ page }) => {
  await page.goto("/build-your-finance-department");
  const salary = page.locator("#salary-3");
  const openPay = async () => {
    await expect(page.locator("#industry")).toBeEnabled();
    await page.getByText("Adjust the in-house hiring assumptions", { exact: true }).click();
    await page.getByText("Adjust gross pay by role", { exact: true }).click();
  };
  await openPay();
  await salary.fill("80");
  await page.reload();
  await openPay();
  await expect(salary).toHaveValue("80.00");
  await page.getByRole("button", { name: "Restore benchmark assumptions" }).click();
  await salary.fill("");
  await salary.blur();
  await expect(salary).toHaveValue("31.73");
  await expect(page.locator("#savings .comparison").last()).toContainText("15% lower");
  await expect(page.locator("#monthly-total")).toHaveText("750");
});

test("finance builder scales workload and enforces the included minimum hours", async ({ page }) => {
  await page.goto("/build-your-finance-department");
  await page.getByLabel("Industry", { exact: true }).selectOption({ label: "Retail & e-commerce" });
  expect(Number((await page.locator("#monthly-total").innerText()).replaceAll(",", ""))).toBeGreaterThan(750);
  await page.getByRole("slider", { name: "Monthly transactions", exact: true }).fill("2500");
  await page.getByRole("button", { name: "CFO advisory", exact: true }).click();
  const hours = await page.locator("#roles input").evaluateAll(nodes => nodes.map(node => Number((node as HTMLInputElement).value)));
  const total = hours.reduce((sum, value, index) => sum + value * [150, 100, 60, 35, 25][index], 0);
  await expect(page.locator("#monthly-total")).toHaveText(total.toLocaleString("en-US"));
  const senior = page.getByRole("spinbutton", { name: "Senior accountant monthly hours", exact: true });
  await senior.fill("0");
  await senior.blur();
  await expect(senior).toHaveValue("4");
});

test("finance builder carries role adjustments into payroll and restores the tab's estimate", async ({ page }) => {
  await page.goto("/build-your-finance-department");
  const senior = page.getByLabel("Senior accountant monthly hours");
  await senior.fill("10");
  await page.getByRole("button", { name: "Payroll support", exact: true }).click();
  await expect(senior).toHaveValue("12");
  await expect(page.locator("#monthly-total")).toHaveText("1,270");
  await expect(page.locator("#hours")).toHaveText("27 hrs / mo");
  await page.locator("#cadence").selectOption("Weekly");
  await page.locator("#channel").selectOption("Phone");
  await page.getByRole("link", { name: "See our working process" }).click();
  await expect(page).toHaveURL(/how-we-work/);
  await page.goBack();
  await expect(senior).toHaveValue("12");
  await expect(page.locator("#cadence")).toHaveValue("Weekly");
  await expect(page.locator("#channel")).toHaveValue("Phone");
  await page.getByLabel("Callback number", { exact: true }).fill("+1 202-555-0100");
  const draft = decodeURIComponent((await page.locator("#discuss").getAttribute("href"))!);
  expect(draft).toContain("AED 1,270/month before tax");
  expect(draft).toContain("My phone number (including country code): +1 202-555-0100");
  await page.getByRole("button", { name: "Restore recommended hours" }).click();
  await expect(senior).toHaveValue("6");
  await expect(page.locator("#monthly-total")).toHaveText("910");
});

test("finance builder prices only allocated work when advisory hours are missing", async ({ page }) => {
  await page.goto("/build-your-finance-department");
  await page.getByRole("button", { name: "CFO advisory", exact: true }).click();
  await expect(page.locator("#monthly-total")).toHaveText("1,295");
  await page.getByLabel("Fractional CFO monthly hours").fill("0");
  await page.getByLabel("Fractional controller monthly hours").fill("0");
  await expect(page.locator("#monthly-total")).toHaveText("750");
  await expect(page.locator("#role-gap")).toContainText("Fractional CFO (0 of 4 h)");
  await expect(page.locator("#workload-scope")).toBeVisible();
  await expect(page.locator("#scope-note")).toContainText("Requested work needing a quote: CFO advisory. The estimate covers the hours shown.");
  await expect(page.locator("#covered-work")).not.toContainText("CFO advisory");
  for (const channel of ["Email", "WhatsApp"]) {
    await page.locator("#channel").selectOption(channel);
    const draft = decodeURIComponent((await page.locator("#discuss").getAttribute("href"))!);
    expect(draft).toContain("Work covered by these hours: Bookkeeping with VAT filing\n");
    expect(draft).toContain("Requested work needing a quote: CFO advisory. The estimate covers the hours shown.");
    expect(draft).toContain("Payable estimate: AED 750/month before tax.");
  }
  await page.getByRole("button", { name: "Restore recommended hours" }).click();
  await expect(page.locator("#scope-note")).toBeHidden();
  await expect(page.locator("#covered-work")).toContainText("CFO advisory");
});

test("finance builder keeps base bookkeeping in the estimate and quotes only excess workload", async ({ page }) => {
  await page.goto("/build-your-finance-department");
  await page.getByLabel("Industry", { exact: true }).selectOption({ label: "Retail & e-commerce" });
  await page.getByLabel("Senior accountant monthly hours").fill("4");
  await page.getByLabel("Junior accountant monthly hours").fill("8");
  await page.getByLabel("Junior admin support monthly hours").fill("3");
  await expect(page.locator("#monthly-total")).toHaveText("750");
  await expect(page.locator("#hours")).toHaveText("15 hrs / mo");
  await expect(page.locator("#vat-included")).toBeVisible();
  const shortfall = "Additional bookkeeping and VAT filing time for this workload (6 h/month)";
  await expect(page.locator("#scope-note")).toContainText(shortfall);
  await expect(page.getByRole("status").filter({ hasText: "Requested work needing a quote" })).toContainText(shortfall);
  for (const channel of ["Email", "WhatsApp", "Phone"]) {
    await page.locator("#channel").selectOption(channel);
    if (channel === "Phone") await page.getByLabel("Callback number", { exact: true }).fill("+1 202-555-0100");
    const draft = decodeURIComponent((await page.locator("#discuss").getAttribute("href"))!);
    expect(draft).toContain("Work covered by these hours: Bookkeeping with VAT filing\n");
    expect(draft).toContain("Requested work needing a quote: " + shortfall);
    expect(draft).toContain("Bookkeeping and VAT monthly minimum: AED 750.");
  }
  await page.getByRole("button", { name: "Restore recommended hours" }).click();
  await expect(page.locator("#scope-note")).toBeHidden();
  await expect(page.locator("#hours")).toHaveText("21 hrs / mo");
  const restoredDraft = decodeURIComponent((await page.locator("#discuss").getAttribute("href"))!);
  expect(restoredDraft).not.toContain("Requested work needing a quote");
});

test("mobile estimate shortcut is reserved for the calculator controls", async ({ page, isMobile }) => {
  test.skip(!isMobile, "The shortcut is only displayed on mobile.");
  for (const viewport of [{ width: 320, height: 568 }, { width: 390, height: 844 }]) {
    await page.setViewportSize(viewport);
    await page.goto("/build-your-finance-department");
    await expect(page.locator("#industry")).toBeEnabled();
    await expect(page.locator("#mobile")).toBeHidden();
    await page.locator("#work").scrollIntoViewIfNeeded();
    await expect(page.locator("#mobile")).toBeVisible();
    await page.locator("#mobile a").click();
    await expect(page.locator("#mobile")).toBeHidden();
    const shortcut = await page.locator(".floating-whatsapp").boundingBox();
    const figures = await page.locator("#estimate .comparison strong, #hours, #mix .subtotal").evaluateAll(
      elements => elements.map(element => element.getBoundingClientRect().right),
    );
    expect(Math.max(...figures)).toBeLessThan(shortcut!.x);
    await page.getByRole("link", { name: "Adjust role hours" }).click();
    await expect(page.locator("#role-hours")).toBeFocused();
    await expect(page.getByRole("heading", { name: "Roles, rates & hours" })).toBeInViewport();
  }
  await page.locator("#people").scrollIntoViewIfNeeded();
  await expect(page.locator("#mobile")).toBeHidden();
});

test("@nojs finance builder keeps a usable starting estimate and enquiry draft", async ({ page }) => {
  await page.goto("/build-your-finance-department");
  await expect(page.locator("#monthly-total")).toHaveText("750");
  await expect(page.locator("#hours")).toHaveText("15 hrs / mo");
  await expect(page.getByLabel("Industry", { exact: true })).toBeDisabled();
  const href = (await page.locator("#discuss").getAttribute("href"))!;
  const floating = new URL((await page.locator("a.floating-whatsapp").getAttribute("href"))!);
  expect(floating.searchParams.get("text")).toBe(new URL(href).searchParams.get("body"));
  expect(decodeURIComponent(href)).toContain("AED 750/month before tax");
  await expect(page.locator("#allocated-cost")).toHaveText("595");
  await expect(page.locator("#minimum-adjustment")).toHaveText("155");
  await expect(page.locator("#total")).toHaveText("50.00");
  expect(decodeURIComponent(href)).toContain("Blended hourly rate: AED 50.00/hr before tax.");
  expect(decodeURIComponent(href)).toContain("Work covered by these hours: Bookkeeping with VAT filing");
  expect(decodeURIComponent(href)).not.toContain("Requested work needing a quote");
  await expect(page.getByRole("link", { name: "Adjust role hours" })).toBeHidden();
  await expect(page.getByRole("link", { name: "discuss your workload with LedgerByte" })).toHaveAttribute("href", floating.href);
});

test("@reduced finance builder remains operable with reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/build-your-finance-department");
  await page.getByRole("spinbutton", { name: "Senior accountant monthly hours", exact: true }).fill("5");
  await expect(page.locator("#monthly-total")).toHaveText("750");
  await expect(page.locator("main")).toBeVisible();
  // The shared reduced-motion styles use a 0.01 ms fallback, including focus colors.
  const timings = await page.locator("main").evaluate(node =>
    node.getAnimations({ subtree: true }).map(animation => animation.effect!.getComputedTiming()),
  );
  for (const timing of timings) {
    expect(Number(timing.duration)).toBeLessThanOrEqual(0.01);
    expect(timing.iterations).toBeLessThanOrEqual(1);
  }
});

test("online estimate keeps the current fee and quote scope and only confirms a delivery ID", async ({ page }) => {
  const sent: { message: string; service: string; location: string }[] = [];
  await page.route("**/api/contact", route => {
    sent.push(route.request().postDataJSON());
    return route.fulfill(sent.length === 1
      ? { status: 202, json: { message: "Request received." } }
      : { status: 201, json: { enquiryId: "mock-accepted" } });
  });
  await page.goto("/build-your-finance-department");
  await page.getByLabel("Fractional CFO monthly hours").fill("1");
  await expect(page.locator("#minimum-rule")).toContainText("AED 745");
  await page.getByText("Send estimate online", { exact: true }).click();
  const form = page.getByRole("form", { name: "Send your estimate" });
  await form.getByLabel("Name", { exact: true }).fill("Sample Buyer");
  await form.getByLabel("Email").fill("buyer@example.invalid");
  const send = form.getByRole("button", { name: "Send enquiry" });
  await send.click();
  await expect(form.getByRole("alert")).toBeVisible();
  expect(sent[0]).toMatchObject({ service: "Finance Team Cost Estimate", location: "United Arab Emirates" });
  expect(sent[0].message).toContain("Payable estimate: AED 750/month");
  expect(sent[0].message).toContain("Fractional CFO · 1 h/month");
  await send.click();
  await expect(form.getByRole("status")).toContainText("accepted for email delivery");
  await expect(send).toBeDisabled();

  await page.getByRole("button", { name: "CFO advisory", exact: true }).click();
  await page.getByLabel("Fractional controller monthly hours").fill("0");
  await expect(form.getByRole("status")).toHaveCount(0);
  await expect(send).toBeEnabled();
  await send.click();
  await expect(form.getByRole("status")).toBeVisible();
  expect(sent).toHaveLength(3);
  expect(sent[2].message).toContain("Payable estimate: AED 1,345/month");
  expect(sent[2].message).toContain("Requested work needing a quote: CFO advisory");
  expect(sent[2].message).toEqual(new URL((await page.locator("#discuss").getAttribute("href"))!).searchParams.get("body"));
  expect(page.url()).not.toContain("buyer");
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
});

test("online callback and WhatsApp requests require the correct number and discard it on channel change", async ({ page }) => {
  const messages: string[] = [];
  await page.route("**/api/contact", route => {
    messages.push(route.request().postDataJSON().message);
    return route.fulfill({ status: 201, json: { enquiryId: "mock-accepted" } });
  });
  await page.goto("/build-your-finance-department");
  const channel = page.getByLabel("Preferred contact", { exact: true });
  await channel.selectOption("Phone");
  await page.getByText("Send estimate online", { exact: true }).click();
  const form = page.getByRole("form", { name: "Send your estimate" });
  await form.getByLabel("Name", { exact: true }).fill("Sample Buyer");
  await form.getByLabel("Email").fill("buyer@example.invalid");
  const send = form.getByRole("button", { name: "Send enquiry" });
  await expect(send).toBeDisabled();
  await page.getByLabel("Callback number", { exact: true }).fill("+1 202 555 0110");
  await send.click();
  await expect(form.getByRole("status")).toBeVisible();
  expect(messages[0]).toContain("+1 202 555 0110");
  await channel.selectOption("WhatsApp");
  await expect(send).toBeDisabled();
  await form.getByLabel("WhatsApp number").fill("+1 202 555 0121");
  await send.click();
  await expect(form.getByRole("status")).toBeVisible();
  expect(messages[1]).toContain("+1 202 555 0121");
  expect(messages[1]).not.toContain("0110");
  await channel.selectOption("Email");
  await send.click();
  await expect(form.getByRole("status")).toBeVisible();
  expect(messages[2]).not.toContain("202 555");
  expect(await page.evaluate(() => JSON.stringify(sessionStorage))).not.toContain("202 555");
});
