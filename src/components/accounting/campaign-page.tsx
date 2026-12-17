import Link from "next/link";
import { ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import { StructuredData } from "@/components/structured-data";
import { serviceContactHref } from "@/content/accounting";
import { campaigns, type CampaignPath } from "@/content/campaigns";
import { getPageSeo } from "@/content/seo";
import { enquiryDimensions, serviceWhatsAppHref } from "@/lib/enquiry-options";
import {
  buildBreadcrumbSchema,
  buildSchemaGraph,
  buildServiceSchema,
  buildWebPageSchema,
} from "@/lib/schema";
import { absoluteUrl, SITE_NAME } from "@/lib/seo";
import styles from "./campaign-page.module.css";

export function CampaignPage({ path }: { path: CampaignPath }) {
  const campaign = campaigns[path];
  const { service, market, marketPath, example } = campaign;
  const { title, description, lastModified } = getPageSeo(path);
  const dimensions = enquiryDimensions(service, market);
  const contact = serviceContactHref(service, market);
  const schema = buildSchemaGraph(
    {
      ...buildWebPageSchema({ path, name: title, description, dateModified: lastModified }),
      mainEntity: { "@id": absoluteUrl(path) + "#service" },
    },
    buildBreadcrumbSchema([
      { name: SITE_NAME, path: "/" },
      { name: market, path: marketPath },
      { name: service, path },
    ]),
    {
      ...buildServiceSchema({ path, name: service, description: campaign.intro, jurisdiction: market }),
      ...("price" in campaign && {
        offers: {
          "@type": "Offer",
          url: absoluteUrl(path),
          price: campaign.price,
          priceCurrency: "AED",
          description: campaign.intro,
        },
      }),
    },
  );

  return (
    <main
      id="main-content"
      className="accounting-page accounting-wrap"
      data-analytics-service={dimensions.service}
      data-analytics-market={dimensions.market}
    >
      <StructuredData data={schema} />
      <nav className="accounting-breadcrumb" aria-label="Breadcrumb">
        <Link href="/">{SITE_NAME}</Link>
        <span aria-hidden="true">/</span>
        <Link href={marketPath}>{market}</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{service}</span>
      </nav>
      <section className={styles.hero}>
        <div data-aeo-answer>
          <p className="eyebrow">{campaign.eyebrow}</p>
          <h1>{campaign.heading}</h1>
          <p className="accounting-lead">{campaign.intro}</p>
          <div className={styles.actions}>
            <Link href={contact} className="button button-amber">
              {campaign.action} <ArrowUpRight aria-hidden="true" />
            </Link>
            <a className="text-link" href={serviceWhatsAppHref(service, market)} target="_blank" rel="noreferrer">
              Ask on WhatsApp <ArrowUpRight aria-hidden="true" />
            </a>
          </div>
        </div>
        <figure className={styles.sheet}>
          <figcaption>
            <span className="eyebrow">{example.label}</span>
            {example.title}
          </figcaption>
          <dl>
            {example.rows.map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </figure>
      </section>
      <ol className={styles.details}>
        {campaign.details.map(([heading, copy], index) => (
          <li key={heading}>
            <span className="eyebrow" aria-hidden="true">0{index + 1}</span>
            <h2>{heading}</h2>
            <p>{copy}</p>
          </li>
        ))}
      </ol>
      <section className={styles.next}>
        <div>
          <h2>{campaign.next}</h2>
          <p>{campaign.request}</p>
          <p>{campaign.privacy}</p>
        </div>
        <Link href={contact} className="button button-amber">
          Open enquiry form <ArrowUpRight aria-hidden="true" />
        </Link>
      </section>
    </main>
  );
}
