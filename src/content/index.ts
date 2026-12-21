import financeData from "@/content/generated/finance-services.json";
import userProvidedCopy from "@/content/user-provided.json";
import type { FinanceService, TeamMember } from "@/content/types";

export const financeServices = financeData as FinanceService[];
export const financeServiceGroups = [
  {
    title: "Finance Operations",
    description:
      "Day-to-day accounting support, payroll discipline, and systems that keep finance operations running cleanly.",
    services: [
      "Accounting & Bookkeeping",
      "Accounting Automation & Systems",
      "Payroll & WPS Management",
    ],
    source: "rendered-text/ledgerbyte.io/services.txt",
  },
  {
    title: "Compliance & Reporting",
    description:
      "Tax, VAT, and reporting support that gives leadership cleaner visibility and fewer compliance surprises.",
    services: ["Tax, VAT & Compliance", "Financial Reporting & MIS"],
    source: "rendered-text/ledgerbyte.io/services.txt",
  },
  {
    title: "Planning & Advisory",
    description:
      "Forward-looking finance support for forecasting, cash discipline, and leadership decision-making.",
    services: [
      "Cash Flow & Working Capital",
      "Budgeting & Forecasting",
      "Fractional CFO & Finance Advisory",
    ],
    source: "rendered-text/ledgerbyte.io/services.txt",
  },
] as const;

export const trustPoints = [
  {
    title: "Qualified Finance Oversight",
    description:
      "Senior reviewers with ACMA, CGMA, FCA, and ACCA credentials across core finance disciplines.",
    source: "rendered-text/ledgerbyte.io/index.txt",
  },
  {
    title: "Built for Growing Businesses",
    description:
      "Support spanning bookkeeping, payroll, reporting, planning, and fractional CFO advisory.",
    source: "rendered-text/ledgerbyte.io/index.txt",
  },
  {
    title: "Global Operating Support",
    description:
      "A remote-first delivery model designed for modern businesses operating across markets and teams.",
    source: "rendered-text/ledgerbyte.io/index.txt",
  },
  {
    title: "Process-Led Execution",
    description:
      "Structured workflows using cloud accounting tools, reporting packs, and documented finance routines.",
    source: "rendered-text/ledgerbyte.io/index.txt",
  },
] as const;

export const companyPrinciples = [
  {
    title: "Our Mission",
    description:
      "At Ledger Byte, our mission is to empower startups and SMEs globally with modern, tech-driven accounting solutions. We combine automation, accuracy, and expertise to simplify bookkeeping, payroll, and compliance — giving businesses the clarity and confidence to grow.",
    source: "rendered-text/ledgerbyte.io/about-us.txt",
  },
  {
    title: "Our Vision",
    description:
      "Our vision is to be the leading remote accounting partner for emerging businesses globally — transforming traditional finance through technology, transparency, and a commitment to smarter, simpler financial management.",
    source: "rendered-text/ledgerbyte.io/about-us.txt",
  },
] as const;

export const companyValues = [
  {
    title: "Accuracy First",
    description:
      "We don’t guess numbers — we get them right. Precision is the core of everything we do.",
  },
  {
    title: "Driven by Technology",
    description:
      "Modern tools. Smarter workflows. Faster results. That’s how we redefine accounting.",
  },
  {
    title: "Transparency Always",
    description:
      "Clear communication and honest reporting — no surprises, just trust.",
  },
  {
    title: "Client Success = Our Success",
    description:
      "Your growth is our goal. We treat every client’s business like our own.",
  },
  {
    title: "Always Evolving",
    description:
      "We keep learning, improving, and innovating to stay ahead of the curve.",
  },
].map((value) => ({
  ...value,
  source: "rendered-text/ledgerbyte.io/index.txt",
}));

export const founder: TeamMember = {
  name: "Haider Ali",
  role: "Founder and Managing Partner",
  credentials: "CGMA, ACMA",
  image: "/team/haider-ali-approved.jpg",
  description: userProvidedCopy.haiderAliDescription.value,
  source: "src/content/user-provided.json#haiderAliDescription",
};

// Featured alongside Haider in his November 20 homepage handoff.
export const homeTeam: TeamMember[] = [
  {
    name: "Muhammad Ahmad",
    role: "CTO",
    credentials: "BSCS",
    image: "/team/studio/muhammad-ahmad.webp",
    description:
      "Full-stack developer & data analyst skilled in React, Python, SQL & AI. Leads development, analytics, and digital strategy at LedgerByte.",
    source: "src/content/user-provided.json#muhammadAhmadDescription",
  },
  {
    name: "Faisal Nawaz",
    role: "Financial Controller",
    credentials: "FCA",
    homepageCredentials: "FCA with an EY background and extensive financial control experience.",
    image: "/team/studio/faisal-nawaz.webp",
    description:
      "Bringing 25 years of distinguished experience, Faisal has an extensive track record with both national and multinational organizations in Pakistan, delivering exceptional financial leadership and governance.",
    source: "rendered-text/ledgerbyte.io/about-us.txt",
  },
  {
    name: "Sayyam Nasir",
    role: "Fractional Controller",
    credentials: "ACCA",
    image: "/team/studio/sayyam-nasir.webp",
    description:
      "A results-oriented finance professional with over 7 years of experience spanning leading firms such as KPMG and diverse industries across the GCC and Pakistan, Sayyam excels in accounting, financial reporting, and process optimization, consistently delivering precision and efficiency.",
    source: "rendered-text/ledgerbyte.io/about-us.txt",
  },
  {
    name: "Alina Khalid",
    role: "Customer Success Manager",
    credentials:
      "BS (Hons.) in Management Sciences (Marketing); MPhil in Development Studies",
    image: "/team/studio/alina-khalid.webp",
    description:
      "Leveraging over 5 years of multidisciplinary experience spanning education research, university lecturing, operations, HR, and administration across diverse sectors, Alina delivers strategic communication acumen and operational excellence to drive organizational success.",
    source: "rendered-text/ledgerbyte.io/about-us.txt",
  },
];

export const team: TeamMember[] = [founder, ...homeTeam];

export const financeTools = [
  "Zoho",
  "Xero",
  "Caseware",
  "Botkeeper",
  "Microsoft Office",
  "QuickBooks",
] as const;

export const introCallLabel = userProvidedCopy.estimateBookingButton.value;
export const introCallHref = "https://calendar.app.google/iiXfgRSfJQorNTiD8";

export const contactDetails = {
  email: "info@ledgerbyte.io",
  phone: "+971 56 137 1569",
  phoneHref: "+971561371569",
  whatsappHref: "https://wa.me/971561371569",
  location: userProvidedCopy.companyAddress.value,
  address: {
    streetAddress: userProvidedCopy.companyAddress.streetAddress,
    addressLocality: userProvidedCopy.companyAddress.addressLocality,
    addressRegion: userProvidedCopy.companyAddress.addressRegion,
    addressCountry: userProvidedCopy.companyAddress.addressCountry,
  },
  locationSource: userProvidedCopy.companyAddress.source,
  source: "rendered-text/ledgerbyte.io/lets-connect.txt",
} as const;

export const getFinanceService = (slug: string) =>
  financeServices.find((service) => service.slug === slug);

export const getFinanceServiceByTitle = (title: string) =>
  financeServices.find((service) => service.title === title);
