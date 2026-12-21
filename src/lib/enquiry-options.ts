import { cfo, projectOfferFor, projectOffers } from "@/content/project-offers";
import { accountingContact, accountingCopy, accountingServices, getAccountingService, marketNames, serviceEnquiryMarket } from "@/content/accounting";
import { campaigns } from "@/content/campaigns";
import { homeUpdate } from "@/content/home-update";

export const financeEnquiryChoices = [...new Set([
  ...projectOffers.map(item => item.name),
  ...homeUpdate.offers.map(offer => offer.name),
  ...accountingServices.filter(item => item.slug !== "fractional-cfo-advisory").map((service) => service.title),
  ...Object.values(campaigns).map(campaign => campaign.service),
  "Finance Team Cost Estimate",
  "UAE VAT support",
  "Not sure yet",
])];

const markets = new Set(Object.values(marketNames));
const campaignOptions = Object.entries(campaigns).map(([path, campaign]) => ({
  ...campaign,
  offerId: path.slice(1),
}));

export function selectedCampaign(service: string) {
  return campaignOptions.find(item => item.service === service);
}

// Only a public market name can be carried into a link. The location field also accepts private free text.
export function enquiryMarket(value: unknown) {
  return typeof value === "string" && markets.has(value) ? value : "";
}

export function selectedOffer(service: string) {
  return homeUpdate.offers.find(offer => offer.name === service);
}

export function currentEnquiryName(service: string) {
  if (service === "Fractional CFO & Finance Advisory" || service === "fractional-cfo-advisory") return cfo.name;
  return projectOfferFor(service)?.name ?? homeUpdate.offers.find(offer => offer.previousNames?.includes(service))?.name ?? service;
}

export function enquiryService(value: unknown) {
  if (typeof value !== "string") return "";
  const service = currentEnquiryName(value);
  if (financeEnquiryChoices.includes(service)) return service;
  return accountingServices.find((item) => item.slug === value)?.title ?? "";
}

export function enquiryDimensions(service: string, market: string) {
  const offer = selectedOffer(service) ?? homeUpdate.offers.find(item => item.service === service);
  const campaign = selectedCampaign(service);
  return {
    offerId: projectOfferFor(service)?.id ?? campaign?.offerId,
    service: service === cfo.name ? "fractional-cfo-advisory" : campaign ? "accounting-bookkeeping" : offer?.serviceSlug ?? accountingServices.find(item => item.title === service)?.slug,
    market: Object.entries(marketNames).find(([, name]) => name === market)?.[0].split("/")[1],
  };
}

function enquiryDraft(service: string, market: string) {
  let message = accountingCopy.C08.whatsapp_generic_text;
  if (financeEnquiryChoices.includes(service)) {
    message = `Hi LedgerByte, I would like to discuss ${service}.`;
    const offer = selectedOffer(service);
    if (offer) message += ` ${offer.fit}`;
  }
  if (enquiryMarket(market)) message += ` Market: ${market}.`;
  const campaign = selectedCampaign(service);
  if (campaign) {
    // Only include the public prompts. Never forward text entered in the form.
    message += "\n\n" + campaign.prompts.map(prompt => `${prompt}: …`).join("\n");
  }
  return message;
}

export function serviceWhatsAppHref(service = "", market = "") {
  return `${accountingContact.social.whatsapp}?text=${encodeURIComponent(enquiryDraft(service, market))}`;
}

export function catalogueWhatsAppHref(slug: string) {
  const project = projectOffers.find(item => item.href.endsWith("/" + slug));
  if (project) return serviceWhatsAppHref(project.name);
  const service = getAccountingService(slug);
  return serviceWhatsAppHref(service?.title, serviceEnquiryMarket(service));
}

export function serviceEmailHref(service: string, market = "") {
  const email = "mailto:" + accountingContact.contact.email;
  if (!financeEnquiryChoices.includes(service) && !enquiryMarket(market)) return email;
  const subject = financeEnquiryChoices.includes(service) ? "LedgerByte enquiry: " + service : "LedgerByte enquiry";
  return `${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(enquiryDraft(service, market))}`;
}
