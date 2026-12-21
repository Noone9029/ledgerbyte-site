import { projectOffers, projectOfferFor, cfo } from "./project-offers";
import data from "./accounting.json";

export interface PageTarget {
  page_key: string;
  path?: string;
}
export interface CopySection {
  heading: string;
  sampleKey?: string;
  paragraphs: string[];
  bullets: string[];
  blocks?: (string | string[])[];
}
export interface AccountingPage {
  title: string;
  description: string;
  path: string;
  heading: string;
  intro: string;
  cta: string;
  formService?: string;
  cardStrapline?: string;
  eyebrow?: string;
  hero_note?: string;
  closing_heading?: string;
  sections: CopySection[];
  faqs: { question: string; answer: string }[];
  related: { route: string; label: string; target?: PageTarget }[];
  pathways?: {
    heading: string;
    text: string;
    cta: string;
    target: PageTarget;
  }[];
  featured_services?: string[];
}
export interface AccountingService {
  key: string;
  slug: string;
  title: string;
  group: string;
  summary: string;
  output: string;
  boundary: string;
  audience: string | string[];
}
export const accountingPages = data.pages as Record<string, AccountingPage>;
export const accountingServices = data.services as AccountingService[];
// The two stand-alone pages are searchable without creating duplicate /finance/services routes.
export const serviceDirectory: AccountingService[] = [
  ...projectOffers.map(offer => ({
    key: offer === cfo ? "services/fractional-cfo" : offer.id,
    slug: offer === cfo ? "fractional-cfo-advisory" : offer.id,
    title: offer.name,
    group: offer.id === "uae-e-invoicing-readiness" ? "UAE Tax & Formation" : "Reporting & Advisory",
    summary: offer.summary,
    output: offer.terms,
    boundary: offer === cfo ? getAccountingService("fractional-cfo-advisory")!.boundary : accountingPages[offer.id].sections.at(-1)?.paragraphs[0] ?? "",
    audience: "United Arab Emirates",
  })),
  ...accountingServices.filter(service => service.slug !== "fractional-cfo-advisory"),
];
// The eight services in the original expanding-card showcase, with approved copy.
export const accountingShowcaseServices = [
  "accounting-automation-systems",
  "accounting-bookkeeping",
  "budgeting-forecasting",
  "cash-flow-working-capital",
  "financial-reporting-mis",
  "fractional-cfo-advisory",
  "payroll-wps-management",
  "tax-vat-compliance",
].map((slug) => {
  const service = accountingServices.find((item) => item.slug === slug);
  if (!service) throw new Error(`Unmapped showcase service: ${slug}`);
  return service;
});
export const accountingGroups = data.replacements.C06.groups;
export const accountingCopy = data.replacements;
export const accountingContact = data.contact;
export const contentPaths: Record<string, string> = {
  ...data.paths,
  services: "/finance/services",
  regions: "/regions",
  insights: "/insights",
};
export const guideKeys = Object.keys(accountingPages).filter((key) =>
  key.startsWith("insights/"),
);
export const marketKeys = Object.keys(accountingPages).filter((key) =>
  key.startsWith("regions/"),
);
export const marketNames: Record<string, string> = {
  "regions/uae": "United Arab Emirates",
  "regions/saudi-arabia": "Saudi Arabia",
  "regions/united-states": "United States",
  "regions/united-kingdom": "United Kingdom",
  "regions/ireland": "Ireland",
  "regions/pakistan": "Pakistan",
};
export function serviceJurisdiction(group?: string) {
  if (group === "UAE Tax & Formation") return marketNames["regions/uae"];
  if (group === "Saudi Arabia") return marketNames["regions/saudi-arabia"];
}
export function serviceEnquiryMarket(service?: AccountingService) {
  return service?.slug === "payroll-wps-management" ? marketNames["regions/uae"] : serviceJurisdiction(service?.group);
}
export function contentPath(key: string) {
  const path = contentPaths[key];
  if (!path) throw new Error(`Unmapped accounting content target: ${key}`);
  return path;
}
export function serviceContactHref(service?: string, market?: string) {
  const params = [];
  if (service) params.push(`service=${encodeURIComponent(projectOfferFor(service)?.id ?? service)}`);
  if (market) params.push(`market=${encodeURIComponent(market)}`);
  return `/contact${params.length ? "?" + params.join("&") : ""}#enquiry-heading`;
}
export function getAccountingService(slug: string) {
  return accountingServices.find((service) => service.slug === slug);
}
