import { projectOffers, cfo, eventsPage } from "@/content/project-offers";
import { accountingPages, accountingServices, accountingContact, marketNames, serviceContactHref, serviceEnquiryMarket, serviceJurisdiction } from "@/content/accounting";
import { campaigns } from "@/content/campaigns";
import { filingOfferForPath } from "@/content/home-update";
import { guideExamples } from "@/content/insight-guides";
import { serviceWhatsAppHref } from "./enquiry-options";

const pageEnquiryServices: Record<string, string> = {
  "insights/month-end-close": "Month-End & Year-End Close Support",
  "regions/uae": "Accounting & Bookkeeping",
  "regions/united-states": "Accounting & Bookkeeping",
  "regions/pakistan": "Accounting & Bookkeeping",
};

export function pageEnquiry(pageKey: string) {
  const page = accountingPages[pageKey];
  const service = accountingServices.find(item => item.key === pageKey);
  const filingOffer = filingOfferForPath(page.path);
  const example = guideExamples[pageKey];
  const jurisdiction = filingOffer ? marketNames["regions/uae"] : serviceJurisdiction(service?.group);
  const market = marketNames[pageKey] ?? jurisdiction;
  const enquiryLocation = market ?? serviceEnquiryMarket(service);
  const context = projectOffers.find(item => item.href === page.path)?.name ?? filingOffer?.name ?? service?.title ?? page.formService ?? pageEnquiryServices[pageKey] ?? example?.service;
  return { service, filingOffer, jurisdiction, market, context, enquiryLocation };
}

// Only pass public links to the client. Contact and estimator drafts stay page-local.
export const pageWhatsAppLinks: Record<string, string> = {};
export const pageContactLinks: Record<string, string> = {};

function addPageLinks(path: string, service?: string, market?: string) {
  if (!service && !market) return;
  pageWhatsAppLinks[path] = serviceWhatsAppHref(service, market);
  pageContactLinks[path] = serviceContactHref(service, market);
}

for (const [key, page] of Object.entries(accountingPages)) {
  const { context, enquiryLocation } = pageEnquiry(key);
  addPageLinks(page.path, context, enquiryLocation);
}
for (const [path, { service, market }] of Object.entries(campaigns)) {
  addPageLinks(path, service, market);
}

addPageLinks("/", cfo.name);
addPageLinks(eventsPage.href, cfo.name);
pageWhatsAppLinks[eventsPage.href] = `${accountingContact.social.whatsapp}?text=${encodeURIComponent(eventsPage.message)}`;
