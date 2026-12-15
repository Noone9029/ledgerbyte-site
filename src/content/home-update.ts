import { marketNames, serviceContactHref } from "./accounting";
import { bookkeepingMonthlyMinimum } from "./finance-pricing";

const smePackageName = "SME Accounting + VAT Filing";
export const homeUpdate = {
  offers: [
    {
      name: smePackageName,
      previousNames: ["SME Accounting & Tax Management"],
      serviceSlug: "accounting-bookkeeping",
      fit: "Monthly bookkeeping, senior review and UAE VAT filing.",
      description: "We keep your books current and file your UAE VAT return after you approve it and authorize us to submit.",
      price: bookkeepingMonthlyMinimum,
      unit: "/ month",
      service: "Accounting & Bookkeeping",
      title: "Bookkeeping + VAT",
      summary: "The starting package includes 15 hours of bookkeeping, senior review and admin support. We file your VAT return when due, once you approve it.",
      cta: "Discuss monthly support",
      enquiryHref: serviceContactHref(smePackageName, marketNames["regions/uae"]),
      href: "/regions/uae",
      scope: "UAE accounting and bookkeeping services",
    },
    {
      name: "UAE VAT Return Filing",
      previousNames: ["VAT Return Filing", "VAT Return Support"],
      serviceSlug: "tax-vat-compliance",
      fit: "Preparation and filing for one UAE VAT return.",
      description: "We check your VAT records and prepare your return. Once you approve it and authorize us to submit, we file it for you.",
      price: 750,
      unit: "/ return",
      service: "UAE VAT support",
      title: "VAT return",
      summary: "Already keeping your books? We check the records for one VAT period, prepare the return and file it once you approve.",
      cta: "Ask about VAT on WhatsApp",
      href: "/uae-vat",
      scope: "UAE VAT return filing",
    },
    {
      name: "UAE Corporate Tax Return Filing",
      previousNames: ["UAE Corporate Tax Review & Filing", "UAE Corporate Tax Filing"],
      serviceSlug: "corporate-tax-filing",
      fit: "Preparation and filing for the agreed corporate tax period.",
      description: "We prepare your corporate tax return and share it with you for review. Once you approve the return and authorize us to submit it, we file it for you.",
      price: 1000,
      unit: "/ return",
      service: "UAE Corporate Tax Return Filing",
      title: "Corporate tax return",
      summary: "We prepare your corporate tax return for the agreed period, share it for review and file it once you approve.",
      cta: "Ask about corporate tax on WhatsApp",
      href: "/finance/services/corporate-tax-filing",
      scope: "UAE corporate tax return filing",
    },
  ],
  workstreams: [
    {
      need: "Books or balances behind?", name: "Accounting & Bookkeeping", slug: "accounting-bookkeeping",
      output: "Reconciled books, supporting schedules and open items.", discuss: "Discuss accounting",
    },
    {
      need: "A UAE tax task due?", name: "UAE Tax & VAT", slug: "tax-vat-compliance",
      output: "A review-ready preparation pack with clear approval roles.", discuss: "Discuss tax",
    },
    {
      need: "Need closer financial oversight?", name: "Financial Controller", slug: "fractional-controller",
      output: "Reviewed balances and a list of control issues for your team to resolve.", discuss: "Discuss controller support",
    },
    {
      need: "Planning your next hire?", name: "Fractional CFO", slug: "fractional-cfo-advisory",
      output: "A cash forecast showing how the timing affects available funds.", discuss: "Discuss CFO support",
    },
  ],
  process: [
    { title: "Understand the starting point", text: "Discuss the entity, records, current system, deadlines and the people already involved." },
    { title: "Agree the scope and responsibilities", text: "Define outputs, periods, fees, exclusions and the review calendar. Keep each workstream distinct." },
    { title: "Prepare and resolve exceptions", text: "Organize the agreed work and track missing evidence or questions with named owners." },
    { title: "Review and approve", text: "Review balances, calculations and the business context. Confirm client approval and authorized submission roles." },
    { title: "Hand over and plan the next cycle", text: "Provide the agreed output and open items, then confirm the next inputs and any scope changes." },
  ],
  preparation: "For our first conversation, tell us where you operate, which accounting system you use and the last month you closed. Mention any backlog or upcoming deadline. A short overview is enough.",
  founder: "That’s the question I want your numbers to help you answer. Can you take on a bigger project without tying up too much cash? Can you hire now and still cover next month’s commitments? I started LedgerByte to bring the books, tax work and financial planning together, so you can see what a decision will cost before you make it.",
};

export function filingOfferForPath(path: string) {
  return homeUpdate.offers.find(offer => offer.href === path && offer.serviceSlug !== "accounting-bookkeeping");
}
