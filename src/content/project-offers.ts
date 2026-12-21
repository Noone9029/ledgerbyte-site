// Haider's 21 December 2026 brief. Only these public IDs travel in contact links.
export const projectOffers = [
  {
    id: "part-time-cfo",
    href: "/finance/services/fractional-cfo-advisory",
    name: "Part-time CFO",
    label: "Part-time CFO",
    heading: "Part-time CFO",
    rate: "from AED 5,250 a month",
    price: 5250,
    unit: "month",
    fixed: false,
    summary: "Monthly results, a cash forecast, project margins and a review call with a senior finance lead. We work alongside your current accountant.",
    cta: "Talk to Haider",
    terms: "From AED 5,250 a month, before tax. We agree the final scope and fee before work starts."
  },
  {
    id: "year-end-close-2027-budget",
    href: "/year-end-close-2027-budget",
    name: "Year-End Close & 2027 Budget",
    label: "Year-end close and 2027 budget",
    heading: "Year-end close and 2027 budget",
    rate: "from AED 2,500",
    price: 2500,
    unit: "one-off",
    fixed: false,
    summary: "We close your December accounts, list anything still open and build a 12-month budget with a cash forecast.",
    cta: "Get my year-end sorted",
    terms: "From AED 2,500, one-off, before tax. We confirm the fee after checking your records. Paid in full before work starts."
  },
  {
    id: "uae-e-invoicing-readiness",
    href: "/uae-e-invoicing-readiness",
    name: "UAE E-Invoicing Readiness Check",
    label: "E-invoicing readiness",
    heading: "E-invoicing readiness check",
    rate: "AED 1,500",
    price: 1500,
    unit: "one-off",
    fixed: true,
    summary: "If your business is in scope and its revenue is below AED 50 million, you need to appoint an accredited provider by 31 March 2027. We check your company details, invoices and software, then give you a clear action plan.",
    cta: "Check if I'm ready",
    terms: "AED 1,500, one-off, before tax. Paid in full before work starts."
  }
] as const;

export type ProjectOffer = typeof projectOffers[number];
export const [cfo, yearEnd, invoicing] = projectOffers;

export function projectOfferFor(service: string) {
  return projectOffers.find(item => item.id === service || item.name === service);
}

export const projectBusiness = {
  problems: [
    "You're busy, but cash is always tight. Suppliers need paying before your clients pay you.",
    "You find out too late if a project made money. Extra costs only show up after the final invoice.",
    "Your reports arrive late. You make big decisions from your bank balance."
  ],
  audience: "We work with UAE companies that run on projects, including events, exhibitions, fit-out and contracting. If you pay suppliers before your clients pay you, we know the problem.",
  steps: [
    "Talk to us. Spend 15 minutes telling us what's worrying you.",
    "Get a clear price. We agree what's included before any work starts.",
    "See your numbers. You get a clear report and a call to decide what to do next."
  ],
  founder: "I'm Haider Ali, the founder of LedgerByte and a qualified management accountant (ACMA, CGMA). I spent eight years as CFO of an events group in the UAE and Saudi Arabia, so I know what late payments and last-minute costs do to a business. My team and I help owners see problems early, while there's still time to fix them.",
  closing: "Tell us what's worrying you. We'll tell you honestly whether we can help.",
  note: "Prices are before tax. LedgerByte prepares your business for e-invoicing. An accredited provider runs the system."
};
