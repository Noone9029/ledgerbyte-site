import { accountingPages, serviceDirectory, contentPath, marketNames, serviceEnquiryMarket } from "./accounting";
import { projectOfferFor } from "./project-offers";
import { campaigns } from "./campaigns";
import { homeUpdate } from "./home-update";
import catalogue from "./home-service-scopes.json";

const scopes = new Map(catalogue.flatMap(group => group.items.map(item => [item.slug, item.scope] as const)));
const aliases: Record<string, string> = {
  "uae-e-invoicing-readiness": "einvoicing electronic invoices readiness check setup",
  "year-end-close-2027-budget": "December close 2026 budget 2027",
  "accounting-bookkeeping": "outsourced managed bookkeeping accountant accountants bookkeeper bookkeepers book keeping catch up books backlog cleanup bank reconciliation small businesses Dubai bookkeeping Sharjah Abu Dhabi QuickBooks Xero Zoho Books UAE Saudi Arabia Pakistan United States US",
  "accounts-receivable": "outsourced accounts receivable AR overdue invoices unpaid invoices late customer payments customers paying late outstanding invoices customers owe us receipt allocation aging ageing",
  "accounts-payable": "AP outsourced accounts payable supplier bills vendor bills overdue supplier payments unpaid suppliers outstanding vendor invoices bills to pay vendor reconciliation payment runs",
  "accounting-automation-systems": "automate books automate accounting workflows automated bookkeeping automating invoice reconciliation accounts payable automation UAE Dubai Sharjah",
  "finance-department-outsourcing": "outsourced finance department outsourced finance team",
  "fractional-controller": "outsourced financial controller part time financial controller controllership",
  "month-end-year-end-close": "monthly annual close closing books close checklist year end bookkeeping small businesses",
  "financial-reporting-mis": "management reporting services Dubai UAE Pakistan management accounts monthly reporting pack KPI",
  "budgeting-forecasting": "rolling forecast annual budget budget versus actual variance financial planning",
  "cash-flow-working-capital": "cash flow forecasting short term cash runway working capital 13 week cash flow forecast",
  "fractional-cfo-advisory": "fractional CFO advisory chief financial officer outsourced CFO part time CFO Dubai UAE Sharjah",
  "payroll-wps-management": "outsourced payroll processing WPS payroll service UAE Dubai monthly payroll run salary salaries wages protection system payslips",
  "tax-vat-compliance": "monthly tax compliance UAE VAT returns VAT filing tax support",
  "corporate-tax-filing": "UAE corporate tax return tax returns CT return preparation file business corporate tax return",
  "vat-registration": "UAE VAT registration register for VAT TRN application",
  "corporate-tax-registration": "UAE CT registration register for corporate tax",
  "uae-company-formation": "set up a company business setup mainland free zone UAE company formation finance support",
  "internal-audit": "outsourced internal audit controls testing process review",
  "external-audit": "external audit preparation coordination readiness statutory audit evidence pack",
  "ksa-company-formation": "Saudi Arabia KSA company setup Saudi company formation support establish a business",
  "ksa-vat": "Saudi Arabia KSA VAT return filing preparation VAT registration",
  "zatca-filing": "Saudi Arabia ZATCA filing support zakat withholding tax return preparation",
};

// Match a specific offer alongside its underlying service when a visitor asks for that offer.
// A broad VAT query can include the return, registration and compliance as distinct destinations.
const offerTerms: Record<string, string> = {
  "tax-vat-compliance": "standalone uae vat return filing quarterly prepare preparation support",
  "accounting-bookkeeping": "uae sme accounting accountant accountants vat filing bookkeeping bookkeeper package tax management monthly books support",
  "corporate-tax-filing": "uae corporate tax ct review filing",
};

const fillerWords = new Set(["a", "an", "and", "are", "for", "from", "help", "i", "in", "me", "my", "need", "of", "our", "per", "services", "service", "the", "to", "with"]);
const emirates = ["uae", "dubai", "sharjah", "abu dhabi", "ajman", "fujairah", "ras al khaimah", "umm al quwain"];
const uaeLocations = emirates.join(" ");

function normalize(text: string) {
  return text.toLowerCase()
    .replace(/\ba\/([pr])\b/g, "a$1")
    .replace(/\baed(?=\d)/g, "aed ")
    .replace(/(\d),(?=\d{3}\b)/g, "$1")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .replace(/\bcashflows?\b/g, "cash flow")
    .replace(/\b(filings?|file|filed)\b/g, "filing")
    .replace(/\breturns\b/g, "return")
    .replace(/\b(register|registering)\b/g, "registration")
    .replace(/\bunited arab emirates\b/g, "uae")
    .replace(/\bunited kingdom\b/g, "uk")
    .replace(/\bksa\b/g, "saudi arabia")
    .replace(/\bclean up\b/g, "cleanup")
    .replace(/\b(prices?|pricing|costs?|fees?|rates?)\b/g, "price")
    .trim();
}

function hasWord(text: string, word: string) {
  // Match whole amounts and short accounting terms such as AP and AR.
  return word.length <= 2 || /^\d+$/.test(word) ? text.split(" ").includes(word) : text.includes(word);
}

// These are specific routes into bookkeeping. Keep them out of the default
// service count and require a relevant market, workload or exact amount.
const bank = campaigns["/uae-bank-cleanup"];
const pilot = campaigns["/us-cpa-support"];
const uk = accountingPages["regions/united-kingdom"];
const bookkeepingRoutes = [
  {
    triggers: ["cleanup", "reconciliation", String(bank.price)],
    terms: normalize(`${bank.heading} ${bank.eyebrow} ${uaeLocations} account statement bookkeeping price`),
    href: "/uae-bank-cleanup", title: bank.heading, scope: bank.intro, enquiry: bank.service, market: bank.market,
  },
  {
    triggers: ["cpa", "cpas", "overflow", "season", "pilot"],
    terms: normalize(`${pilot.heading} ${pilot.eyebrow} ${pilot.market} cpas outsourced outsourcing paid pilot cleanup reconciliation`),
    href: "/us-cpa-support", title: pilot.heading, scope: pilot.intro, enquiry: pilot.service, market: pilot.market,
  },
  {
    triggers: ["uk"],
    terms: normalize(`${uk.heading} accounting bookkeeper month end close support`),
    href: contentPath("regions/united-kingdom"), title: uk.heading, scope: uk.description,
    enquiry: "Accounting & Bookkeeping", market: marketNames["regions/united-kingdom"],
  },
];

const index = serviceDirectory.map(service => {
  const project = projectOfferFor(service.title);
  const scope = project?.terms ?? scopes.get(service.slug) ?? service.output;
  const offer = homeUpdate.offers.find(item => item.serviceSlug === service.slug);
  const locations = service.group === "UAE Tax & Formation" ? uaeLocations : "";
  const names = normalize([service.title, aliases[service.slug], locations].filter(Boolean).join(" "));
  return {
    service,
    scope,
    offer,
    offerNames: offer ? normalize([offerTerms[service.slug], offer.name, uaeLocations, "price AED", offer.price, offer.unit].join(" ")) : "",
    names,
    terms: normalize([names, scope, service.summary, service.group, project ? "price" : ""].join(" ")),
  };
});

export function findServices(term: string, category: string) {
  const query = normalize(term);
  const tokens = query.split(" ").filter(Boolean);
  const keywords = tokens.filter(word => !fillerWords.has(word));
  const words = keywords.length ? keywords : tokens;
  const localAccountant = /\baccountants?\b/.test(query) && emirates.some(place => ` ${query} `.includes(` ${place} `));
  const packageIntent = localAccountant || words.includes("sme") || words.includes("package") || (
    words.includes("vat") && words.some(word => ["bookkeeping", "accounting", "books", "monthly"].includes(word))
  );
  const filingIntent = words.includes("vat") || words.includes("review");
  const priceIntent = words.includes("price") || words.includes("aed") || words.some(word => /^\d+$/.test(word));
  return index.flatMap(({ service, scope, offer, offerNames, names, terms }) => {
    if (category && service.group !== category) return [];
    const href = contentPath(service.key);
    const rows = [];
    if (service.slug === "accounting-bookkeeping") {
      for (const { triggers, terms, ...destination } of bookkeepingRoutes) {
        if (triggers.some(trigger => words.includes(trigger)) && words.every(word => hasWord(terms, word))) {
          rows.push({ service, ...destination, rank: 4 });
        }
      }
    }
    const offerIntent = priceIntent || (offer?.enquiryHref ? packageIntent : filingIntent);
    if (offer && offerIntent && words.every(word => hasWord(offerNames, word))) {
      rows.push({
        service,
        scope: `From AED ${offer.price.toLocaleString("en-AE")} ${offer.unit} before tax · ${offer.fit}`,
        title: offer.name,
        href: offer.enquiryHref ?? offer.href,
        enquiry: offer.name,
        market: marketNames["regions/uae"],
        rank: filingIntent && !offer.enquiryHref ? 4 : 3,
      });
    }
    if (words.every(word => hasWord(terms, word)) && rows[0]?.href !== href) {
      const rank = !query ? 0 : Number(words.every(word => hasWord(names, word))) + Number(names.includes(query));
      rows.push({ service, scope, title: service.title, href, enquiry: service.title, market: serviceEnquiryMarket(service) ?? "", rank });
    }
    return rows;
  }).sort((a, b) => b.rank - a.rank);
}
