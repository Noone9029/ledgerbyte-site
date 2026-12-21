import Image from "next/image";
import { accountingPages } from "@/content/accounting";
import { cfo } from "@/content/project-offers";
import { ProjectActions } from "./project-actions";
import styles from "./home-intro.module.css";

export function HomeIntro() {
  const home = accountingPages.home;
  const splitAt = home.heading.indexOf(" for ");
  return (
    <section className={`accounting-home-hero ${styles.hero}`} data-home-section="hero">
      <div className={`accounting-wrap ${styles.intro}`}>
        <div>
          <h1>{home.heading.slice(0, splitAt)} <em>{home.heading.slice(splitAt + 1)}</em></h1>
          <p className="accounting-lead" data-aeo-answer>{home.intro}</p>
          <ProjectActions offer={cfo} />
          <p className={styles.credentials}>Led by Haider Ali, ACMA, CGMA. Seven years in finance leadership at an events group across the UAE and Saudi Arabia.</p>
        </div>
        <Image src="/art/uae-bookkeeping-review.webp" alt="An accountant and a UAE business owner reviewing a financial report together"
          width={1536} height={1024} fetchPriority="high" loading="eager" sizes="(max-width: 800px) 90vw, (max-width: 1439px) 50vw, 706px" />
      </div>
    </section>
  );
}
