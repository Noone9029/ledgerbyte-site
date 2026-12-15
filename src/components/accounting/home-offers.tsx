import Link from "next/link";
import styles from "./home-intro.module.css";
import { ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import { marketNames } from "@/content/accounting";
import { catalogueWhatsAppHref, serviceWhatsAppHref } from "@/lib/enquiry-options";
import { homeUpdate } from "@/content/home-update";

export function HomeOffers() {
  return (
    <section className={`accounting-home-offers ${styles.offers}`} id="offers" data-home-section="offers" data-scroll-reveal>
      <div className="accounting-wrap">
        <p className="eyebrow">UAE accounting and tax</p>
        <h2>Monthly support or a single return?</h2>
        <p>Choose monthly support if you need help keeping the books. If your records are ready, ask us to prepare a single return.</p>
        <div className="accounting-home-offer-grid">
          {homeUpdate.offers.map(offer => (
            <section className="accounting-home-offer" key={offer.name} id={offer.href === "/uae-vat" ? "filing" : undefined}>
              <p className={styles.label}>{offer.unit === "/ month" ? "Monthly support" : "One-off filing"}</p>
              <Link className="accounting-offer-overview" href={offer.enquiryHref ?? offer.href}>
                <h3>{offer.title}</h3>
                <p className="accounting-offer-price">From AED {offer.price.toLocaleString("en-AE")} <small>{offer.unit === "/ month" ? "a month" : "per return"}</small></p>
              </Link>
              <p className="accounting-offer-fit">{offer.summary}</p>
              <details className="accounting-offer-details">
                <summary aria-label={`What's included, ${offer.title}`}>What&apos;s included</summary>
                <p><strong>{offer.name}</strong> · {offer.description}</p>
                <Link className="accounting-offer-scope" href={offer.href}>{offer.scope} ↗</Link>
              </details>
              {offer.enquiryHref ? (
                <Link className="text-link" href={offer.enquiryHref}>{offer.cta}<ArrowUpRight aria-hidden="true" /></Link>
              ) : (
                <a className="text-link" href={serviceWhatsAppHref(offer.name, marketNames["regions/uae"])} target="_blank" rel="noreferrer">{offer.cta}<ArrowUpRight aria-hidden="true" /></a>
              )}
            </section>
          ))}
        </div>
        <div className={styles.note}>
          <p>Monthly fees are before tax. We confirm the scope and final fee after reviewing your records.</p>
          <a href="#catalogue-search">Find your service ↓</a>
        </div>
      </div>
    </section>
  );
}

export function HomeWorkstreams() {
  return (
    <div className="accounting-home-pillars">
      {homeUpdate.workstreams.map(work => (
        <article key={work.name}>
          <h3><Link href={`/finance/services/${work.slug}`} title={work.need}>
            {work.name}<ArrowUpRight aria-hidden="true" />
          </Link></h3>
          <details>
            <summary aria-label={`Typical output, ${work.name}`}>Typical output</summary>
            <p>{work.output}</p>
            {work.slug === "tax-vat-compliance" && <div className="accounting-workstream-tax-links">
              <Link href="/uae-vat">VAT return scope ↗</Link>
              <Link href="/finance/services/corporate-tax-filing">Corporate tax return filing ↗</Link>
            </div>}
          </details>
          <a className="text-link" href={catalogueWhatsAppHref(work.slug)} target="_blank" rel="noreferrer">{work.discuss}<ArrowUpRight aria-hidden="true" /></a>
        </article>
      ))}
    </div>
  );
}

export function HomeWorkingProcess() {
  return (
    <section id="how-we-work" className="accounting-home-process-section accounting-wrap" data-home-section="process" data-scroll-reveal>
      <div>
        <p className="eyebrow">How we work</p><h2>Clear scope. Clear responsibility.</h2>
        <Link className="text-link" href="/how-we-work">Read the full working process<ArrowUpRight aria-hidden="true" /></Link>
        <details className="accounting-process-preparation"><summary>What to have ready</summary><p>{homeUpdate.preparation}</p></details>
      </div>
      <ol className="accounting-home-process-steps">
        {homeUpdate.process.map(step => (
          <li key={step.title}><details><summary>{step.title}</summary><p>{step.text}</p></details></li>
        ))}
      </ol>
    </section>
  );
}
