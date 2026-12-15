import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import { minimumHours, roles, startingEstimate } from "@/app/(english)/build-your-finance-department/calculator";
import { accountingContact, accountingPages } from "@/content/accounting";
import styles from "./home-intro.module.css";

const team = roles.flatMap(({ name }, i) => minimumHours[i] ? [{
  name: name === "Junior admin support" ? "Admin support" : name,
  hours: minimumHours[i],
}] : []);
const largestAllocation = Math.max(...team.map(role => role.hours));

function ReviewsLink() {
  return (
    <a href={accountingContact.social.trustpilot} target="_blank" rel="noreferrer" className={styles.reviews}>
      Read our Trustpilot reviews <ArrowUpRight aria-hidden="true" />
    </a>
  );
}

export function HomeIntro() {
  const home = accountingPages.home;
  const splitAt = home.heading.indexOf(", ") + 1;
  return (
    <section className={`accounting-home-hero ${styles.hero}`} data-home-section="hero">
      <div className={`accounting-wrap ${styles.intro}`}>
        <div>
          <p className="eyebrow">{home.eyebrow}</p>
          <h1>{splitAt ? <>{home.heading.slice(0, splitAt)} <em>{home.heading.slice(splitAt + 1)}</em></> : home.heading}</h1>
          <p className="accounting-lead" data-aeo-answer>{home.intro}</p>
          <p className={styles.price}>
            From AED {startingEstimate.monthly} a month
            <small>{startingEstimate.totalHours} team hours included &nbsp; / &nbsp; Before tax</small>
          </p>
          <div className="hero-actions">
            <Link className="button button-amber" href="/build-your-finance-department#builder">
              Estimate my monthly fee <ArrowUpRight aria-hidden="true" />
            </Link>
            <a className="text-link" href="#filing">I only need a tax return <ArrowDown aria-hidden="true" /></a>
          </div>
          <ReviewsLink />
        </div>
        <Image src="/art/uae-bookkeeping-review.webp" alt="An accountant and a UAE business owner reviewing a financial report together"
          width={1536} height={1024} fetchPriority="high" loading="eager" sizes="(max-width: 800px) 90vw, (max-width: 1439px) 50vw, 706px" />
      </div>
      <div className={styles.rail}>
        <div className="accounting-wrap">
          <ReviewsLink />
          <p>Already have an accountant? <Link href="/finance">Explore controller and CFO support <ArrowUpRight aria-hidden="true" /></Link></p>
        </div>
      </div>
      <div className={styles.team}>
        <div className="accounting-wrap">
          <div>
            <p className="eyebrow">Monthly package</p>
            <h2>Who works on your books?</h2>
            <p>The starting package includes {startingEstimate.totalHours} hours across three roles.</p>
          </div>
          <dl>
            {team.map(({ name, hours }) => (
              <div key={name}>
                <dt>{name}</dt>
                <dd><span aria-hidden="true"><i style={{ width: `${100 * hours / largestAllocation}%` }} /></span>{hours} h</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
      <div className="accounting-wrap" id="analytics-inline" />
    </section>
  );
}
