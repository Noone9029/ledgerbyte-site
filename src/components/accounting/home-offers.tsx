import Link from "next/link";
import { ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import { accountingContact } from "@/content/accounting";
import { cfo, projectBusiness, projectOffers } from "@/content/project-offers";
import { BookingLink } from "./project-actions";
import styles from "./home-intro.module.css";

export function HomeOffers({ home = false }: { home?: boolean }) {
  return (
    <section className={`accounting-home-offers ${styles.offers}`} id="offers" data-home-section="offers" data-scroll-reveal={home || undefined}>
      <div className="accounting-wrap">
        <h2>How we can help</h2>
        <div className="accounting-home-offer-grid">
          {projectOffers.map(offer => (
            <section className="accounting-home-offer" key={offer.id} data-analytics-offer={offer.id}>
              <Link className="accounting-offer-overview" href={offer.href}>
                <h3>{offer.heading}, <span className={styles.rate}>{offer.rate} <small>before tax</small></span></h3>
              </Link>
              <p className="accounting-offer-fit">{offer.summary}</p>
              <div className={styles.offerActions}>
                {offer.id === cfo.id ? <>
                  <BookingLink label={offer.cta} />
                  <Link className="text-link" href={`${offer.href}#sample-report`}>See a sample monthly report <ArrowUpRight aria-hidden="true" /></Link>
                </> : <Link className="button button-amber" href={offer.href}>{offer.cta} <ArrowUpRight aria-hidden="true" /></Link>}
              </div>
            </section>
          ))}
        </div>
        <div className={styles.note}>
          <p>{projectBusiness.note}</p>
          {home && <>
            <Link href="/finance/services">Need bookkeeping, VAT or corporate tax? See all services.</Link>
            <a href={accountingContact.social.trustpilot} target="_blank" rel="noreferrer">Read our Trustpilot reviews <ArrowUpRight aria-hidden="true" /></a>
          </>}
        </div>
      </div>
    </section>
  );
}
