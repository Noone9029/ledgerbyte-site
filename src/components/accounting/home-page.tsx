import Image from "next/image";
import { insightsEnglishUrl } from "@/lib/review-links";
import Link from "next/link";
import { ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import { founder } from "@/content";
import { accountingContact, accountingPages, accountingServices } from "@/content/accounting";
import { Faqs, TeamGrid } from "./content-page";
import { StructuredData } from "@/components/structured-data";
import { ScrollReveals } from "@/components/motion/scroll-reveals";
import { HomeCatalogue } from "./home-catalogue";
import { GuideCards } from "./guide-cards";
import { HomeOffers, HomeWorkingProcess, HomeWorkstreams } from "./home-offers";
import { catalogueWhatsAppHref } from "@/lib/enquiry-options";
import { homeUpdate } from "@/content/home-update";
import { CashBridgePreview } from "./finance-examples";
import { HomeIntro } from "./home-intro";
import styles from "./home-intro.module.css";
import { buildFaqSchema, buildSchemaGraph, buildUaeOffer, buildWebPageSchema } from "@/lib/schema";

export function AccountingHome() {
  const home = accountingPages.home;
  return (
    <>
      <StructuredData data={buildSchemaGraph(
        buildWebPageSchema({ path: "/", name: home.title, description: home.description }),
        buildFaqSchema(home.faqs),
        ...homeUpdate.offers.map(buildUaeOffer),
      )} />
      <main id="main-content" className="accounting-page accounting-home-flow">
        <ScrollReveals />
        <HomeIntro />
        <HomeOffers />

        <section id="worked-example" className={`accounting-worked-examples accounting-wrap ${styles.example}`} data-home-section="worked-example" aria-labelledby="worked-example-title" data-scroll-reveal>
          <div>
            <p className="eyebrow">Illustrative example &nbsp; / &nbsp; One month</p>
            <h2 id="worked-example-title">AED 30,000 profit. <em>Why did cash fall?</em></h2>
            <p>Customers paid AED 60,000 of the AED 100,000 you invoiced. You paid out AED 80,000.</p>
            <Link className="text-link" href="/insights/profit-and-cash#cash-bridge">See the calculation <ArrowUpRight aria-hidden="true" /></Link>
          </div>
          <div className="accounting-home-example"><CashBridgePreview /></div>
          <div className="accounting-receipt-proof">
            <div className="accounting-receipt-title">
              <Image src="/art/examples/receipt-matching.webp" alt="" width={144} height={96}
                sizes="96px" />
              <div><p className="eyebrow">Illustrative workpaper</p><h3>Matching a customer receipt</h3></div>
            </div>
            <p>One AED 10,000 receipt settles invoices of AED 6,000 and AED 4,000. Once the remittance is confirmed, the unallocated balance is AED 0.</p>
            <Link className="text-link" href="/finance/services/accounts-receivable#sample-deliverable">Sample receipt allocation<ArrowUpRight aria-hidden="true" /></Link>
          </div>
        </section>

        <section className="accounting-finance-services accounting-wrap" data-home-section="finance-services" data-scroll-reveal>
          <h2>{home.sections[0].heading}</h2>
          <HomeWorkstreams />
          <aside className="accounting-home-department">
            <h3><Link href="/finance/services/finance-department-outsourcing">Full finance department outsourcing<ArrowUpRight aria-hidden="true" /></Link></h3>
            <div className="accounting-department-actions">
              <Link className="text-link" href="/build-your-finance-department">Get an instant estimate<ArrowUpRight aria-hidden="true" /></Link>
              <a className="text-link" href={catalogueWhatsAppHref("finance-department-outsourcing")} target="_blank" rel="noreferrer">Discuss full finance support<ArrowUpRight aria-hidden="true" /></a>
            </div>
          </aside>
        </section>

        <section id="services-showcase" className="accounting-featured accounting-wrap" data-home-section="catalogue" data-scroll-reveal>
          <div className="accounting-section-heading">
            <h2>{home.sections[1].heading}</h2>
            <Link className="text-link" href="/finance/services">All {accountingServices.length} services<ArrowUpRight aria-hidden="true" /></Link>
          </div>
          <HomeCatalogue />
        </section>

        <HomeWorkingProcess />

        <section id="team" className="accounting-team accounting-wrap" data-home-section="team" data-scroll-reveal>
          <div className="accounting-section-heading">
            <div><p className="eyebrow">The people behind the work</p><h2>Meet your finance team.</h2></div>
            <Link className="text-link" href="/about#team">About us<ArrowUpRight aria-hidden="true" /></Link>
          </div>
          <aside className="accounting-founder-note">
            <div className="accounting-founder-intro">
              <Image src={founder.image} alt={founder.name} width={400} height={400} sizes="88px" />
              <div><p className="eyebrow">From the founder</p><h3>Can we afford the next move?</h3></div>
            </div>
            <p>{homeUpdate.founder}</p>
            <Link className="text-link" href="/about/team/haider-ali">Haider Ali, ACMA, CGMA · Founder &amp; Managing Partner<ArrowUpRight aria-hidden="true" /></Link>
          </aside>
          <TeamGrid compact />
        </section>

        <section id="guides" className="accounting-guides accounting-wrap" data-home-section="guides" data-scroll-reveal>
          <div className="accounting-section-heading">
            <h2>Practical guides</h2>
            <div className="accounting-guide-actions">
              <Link className="text-link" href="/insights">Browse practical guides<ArrowUpRight aria-hidden="true" /></Link>
              <a className="text-link" href={insightsEnglishUrl()} target="_blank" rel="noreferrer">Read the blog<ArrowUpRight aria-hidden="true" /></a>
            </div>
          </div>
          <GuideCards />
        </section>

        <Faqs items={home.faqs} heading="Before you get in touch." />

        <section id="contact" className="accounting-closing accounting-home-contact accounting-wrap" data-home-section="contact" data-scroll-reveal>
          <div>
            <h2>{home.closing_heading}</h2>
            <p>Accounting, tax, controller or fractional CFO support. Tell us what you need next.</p>
            <div className="accounting-home-enquiry-actions">
              <a className="button button-amber" href={accountingContact.social.whatsapp} target="_blank" rel="noreferrer">Chat on WhatsApp<ArrowUpRight aria-hidden="true" /></a>
              <Link className="text-link" href="/contact#enquiry-heading">Open enquiry form<ArrowUpRight aria-hidden="true" /></Link>
              <a className="text-link" href={accountingContact.social.trustpilot} target="_blank" rel="noreferrer">Read our Trustpilot reviews<ArrowUpRight aria-hidden="true" /></a>
            </div>
          </div>
          <div className="accounting-home-contact-details">
            <a href={`mailto:${accountingContact.contact.email}`}>{accountingContact.contact.email}</a>
            <a href={`tel:${accountingContact.contact.phone.replace(/\s/g, "")}`}>{accountingContact.contact.phone}</a>
            <address>{accountingContact.contact.address.join(", ")}</address>
          </div>
        </section>
      </main>
    </>
  );
}
