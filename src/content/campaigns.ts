// Haider's AED 500 bank cleanup brief and US CPA overflow pilot, 17 December 2026.
export const campaigns = {
  "/uae-bank-cleanup": {
    service: "UAE Bank Reconciliation",
    market: "United Arab Emirates",
    marketPath: "/regions/uae",
    eyebrow: "One-off bank cleanup",
    heading: "UAE bank reconciliation for AED 500 before tax",
    price: 500,
    intro: "We’ll reconcile one AED bank account for one completed month, with up to 50 statement lines. You’ll see why the bank balance differs from your books and what still needs attention.",
    action: "Check if my account qualifies",
    example: {
      label: "November example · Fictional figures",
      title: "Reconciling the balance",
      rows: [
        ["Balance in the books", "AED 18,650"],
        ["Missing customer payment", "+ AED 1,200"],
        ["Missing bank fee", "− AED 50"],
        ["Balance after approval", "AED 19,800"],
        ["Bank statement balance", "AED 19,800"],
        ["Remaining difference", "AED 0"],
      ],
    },
    details: [
      ["What you’ll need", "The fee covers one UAE business. You’ll need an existing ledger, an opening balance that matches the bank statement and the records for that month."],
      ["What you’ll receive", "We match each statement line to your books and list proposed corrections for your approval before changing any entries. We flag missing records and show the amount of any unresolved difference."],
      ["When it’s ready", "Once we confirm availability, we deliver within 48 hours of receiving both payment and complete records. There’s no subscription. Extra months, other accounts, tax filing and audit work are outside this fee."],
    ],
    next: "Which month needs reconciling?",
    prompts: ["Month to reconcile", "Accounting software", "Approximate number of statement lines"],
    request: "Tell us the month, your accounting software and the approximate number of statement lines. We’ll confirm the scope and send an invoice with secure upload instructions.",
    privacy: "Keep bank statements and financial records out of your initial message.",
  },
  "/us-cpa-support": {
    service: "US CPA Firm Support",
    market: "United States",
    marketPath: "/regions/united-states",
    eyebrow: "Tax season overflow",
    heading: "Bookkeeping support for US CPA firms",
    intro: "Start with a paid pilot for one client file. We’ll clean up the books, reconcile the agreed accounts and return a list of open questions for your reviewer. Your firm handles the tax return.",
    action: "Discuss a paid pilot",
    example: {
      label: "Sample handoff",
      title: "What your reviewer sees",
      rows: [
        ["Bank and card accounts", "Reconciliations"],
        ["Duplicate entries", "Proposed corrections"],
        ["Unmatched transactions", "Open items"],
        ["Missing receipts", "Client questions"],
        ["Review and sign-off", "Your firm"],
      ],
    },
    details: [
      ["Agree on one file", "Choose the period, accounts and cleanup work. We agree on the fee, deadline, access arrangements and handoff format with your team before work begins."],
      ["Prepare the books", "We match bank and card activity to the ledger, identify duplicates and flag transactions that need supporting documents or a decision from your team."],
      ["Review the handoff", "Your reviewer receives the reconciliations and a list of exceptions. Your firm retains responsibility for client communication, tax preparation, review, sign-off and filing."],
    ],
    next: "Which file would you start with?",
    prompts: ["Accounting software", "Number of accounts", "Months involved", "Target handoff date"],
    request: "Tell us the accounting software, number of accounts, months involved and your target handoff date. We’ll confirm the pilot scope, timing and fee.",
    privacy: "Leave client names, tax IDs and financial documents out of your initial message.",
  },
} as const;

export type CampaignPath = keyof typeof campaigns;
