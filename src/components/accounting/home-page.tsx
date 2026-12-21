import Image from "next/image";
import { founder } from "@/content";
import { accountingPages } from "@/content/accounting";
import { cfo, projectBusiness, projectOffers } from "@/content/project-offers";
import { CopyText, Faqs } from "./content-page";
import { StructuredData } from "@/components/structured-data";
import { ScrollReveals } from "@/components/motion/scroll-reveals";
import { HomeOffers } from "./home-offers";
import { BookingLink } from "./project-actions";
import { HomeIntro } from "./home-intro";
import styles from "./home-intro.module.css";
import { buildFaqSchema, buildSchemaGraph, buildProjectOffer, buildWebPageSchema } from "@/lib/schema";

export function AccountingHome() {
  const home = accountingPages.home;
  return (
    <>
      <StructuredData data={buildSchemaGraph(
        buildWebPageSchema({ path: "/", name: home.title, description: home.description }),
        buildFaqSchema(home.faqs),
        ...projectOffers.map(buildProjectOffer),
      )} />
      <main id="main-content" className="accounting-page accounting-home-flow">
        <ScrollReveals />
        <HomeIntro />
        <section className={`accounting-wrap ${styles.split}`} data-home-section="problems" data-scroll-reveal>
          <h2>Does this sound familiar?</h2>
          <ul>{projectBusiness.problems.map(problem => <li key={problem}>{problem}</li>)}</ul>
        </section>
        <HomeOffers home />
        <section className={`accounting-wrap ${styles.split}`} data-home-section="founder" data-scroll-reveal>
          <Image src={founder.image} alt="Haider Ali, founder of LedgerByte" width={400} height={400} sizes="(max-width: 800px) 68vw, 360px" />
          <div>
            <h2>Meet Haider</h2>
            <p>{projectBusiness.founder}</p>
            <BookingLink offerId={cfo.id} />
          </div>
        </section>
        <section className={`accounting-wrap ${styles.split}`} data-home-section="audience" data-scroll-reveal>
          <h2>Who we work with</h2>
          <p><CopyText text={projectBusiness.audience} /></p>
        </section>
        <section className={`accounting-wrap ${styles.split}`} data-home-section="process" data-scroll-reveal>
          <h2>How it works</h2>
          <ol>{projectBusiness.steps.map(step => (
            <li key={step}><strong>{step.slice(0, step.indexOf(".") + 1)}</strong>{step.slice(step.indexOf(".") + 1)}</li>
          ))}</ol>
        </section>
        <Faqs items={home.faqs} heading="Common questions" />
        <section id="contact" className="accounting-closing accounting-wrap" data-home-section="contact" data-scroll-reveal>
          <h2>{home.closing_heading}</h2>
          <p>{projectBusiness.closing}</p>
          <BookingLink offerId={cfo.id} />
        </section>
      </main>
    </>
  );
}
