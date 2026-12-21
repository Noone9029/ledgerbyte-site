import { projectOffers } from "@/content/project-offers";
import { HomeOffers } from "@/components/accounting/home-offers";
import Link from "next/link";
import { StructuredData } from "@/components/structured-data";
import { buildCollectionSchema } from "@/lib/schema";
import {
  accountingPages,
  serviceDirectory,
  contentPath,
} from "@/content/accounting";
import { EnquiryLink } from "@/components/accounting/content-page";
import { getPageSeo } from "@/content/seo";
import { createPageMetadata } from "@/lib/seo";
export const metadata = createPageMetadata(getPageSeo("/finance"), { path: "/finance" });
export default function FinancePage() {
  return (
    <main id="main-content" className="accounting-page">
      <StructuredData data={buildCollectionSchema("/finance", [
        ...projectOffers.map(offer => ({ name: offer.name, path: offer.href })),
        ...(accountingPages.home.pathways ?? [])
        .map(pathway => ({ name: pathway.cta, path: contentPath(pathway.target.page_key) })),
      ])} />
      <section className="accounting-index-hero accounting-wrap">
        <p className="eyebrow">LedgerByte</p>
        <h1>Which finance services does your business need?</h1>
        <p className="accounting-lead" data-aeo-answer>Know your cash, your margins and what&apos;s coming next. Part-time CFO support, year-end close and e-invoicing help for UAE companies.</p>
        <EnquiryLink label="Discuss your requirements" />
      </section>
      <HomeOffers />
      <section className="accounting-market-grid accounting-wrap" aria-label="Choose finance support">
        {accountingPages.home.pathways?.map((pathway) => (
          <article key={pathway.target.page_key}>
            <h2>{pathway.heading}</h2>
            <p>{pathway.text}</p>
            <Link className="accounting-hub-link" href={contentPath(pathway.target.page_key)}>
              {pathway.cta} ↗
            </Link>
          </article>
        ))}
      </section>
      <nav className="accounting-related accounting-wrap" aria-label="Finance services and pricing">
        <div>
          <Link href="/finance/services">All {serviceDirectory.length} finance services ↗</Link>
          <Link href="/finance/services/fractional-cfo-advisory">Part-time CFO ↗</Link>
          <Link href="/build-your-finance-department">Get an instant estimate ↗</Link>
        </div>
      </nav>
    </main>
  );
}
