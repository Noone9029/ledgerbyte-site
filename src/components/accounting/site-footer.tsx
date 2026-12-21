import { projectOffers } from "@/content/project-offers";
import Link from "next/link";
import { EnquiryLink } from "./enquiry-link";
import { Brand } from "@/components/layout/brand";
import { pageContactLinks, pageWhatsAppLinks } from "@/lib/page-enquiry";
import { FooterWhatsApp } from "@/components/layout/floating-whatsapp";
import { createEnquiryHref, startingEstimate } from "@/app/(english)/build-your-finance-department/calculator";
import { insightsEnglishUrl } from "@/lib/review-links";
import {
  accountingContact,
  accountingCopy,
  serviceDirectory,
} from "@/content/accounting";

export function AccountingFooter() {
  return (
    <footer className="accounting-footer">
      <div className="accounting-wrap">
        <div className="accounting-footer-lead">
          <div>
            <Brand />
            <p>{accountingCopy.C01.footer_description}</p>
          </div>
          <EnquiryLink className="button button-amber" pageLinks={pageContactLinks}>
            Get in touch ↗
          </EnquiryLink>
        </div>
        <div className="accounting-footer-grid">
          <div>
            <h2>Services</h2>
            {projectOffers.map(offer => <Link key={offer.id} href={offer.href}>{offer.label}</Link>)}
            <Link href="/finance">Finance overview</Link>
            <Link href="/build-your-finance-department">UAE cost estimate</Link>
            <Link href="/finance/services">All {serviceDirectory.length} services</Link>
            <Link href="/uae-vat">UAE VAT return filing</Link>
          </div>
          <div>
            <h2>LedgerByte</h2>
            <Link href="/about">About us</Link>
            <Link href="/how-we-work">How we work</Link>
            <Link href="/regions">Markets</Link>
            <Link href="/insights">Practical guides</Link>
            <a href={insightsEnglishUrl()}>LedgerByte Insights</a>
            <a
              href={accountingContact.social.linkedin}
              target="_blank"
              rel="noreferrer"
            >
              LinkedIn
            </a>
          </div>
          <div>
            <h2><Link href="/contact">Contact</Link></h2>
            <a href={`mailto:${accountingContact.contact.email}`}>
              {accountingContact.contact.email}
            </a>
            <a
              href={`tel:${accountingContact.contact.phone.replace(/\s/g, "")}`}
            >
              {accountingContact.contact.phone}
            </a>
            <FooterWhatsApp pageLinks={pageWhatsAppLinks} href={accountingContact.social.whatsapp} startingHref={createEnquiryHref(startingEstimate, "WhatsApp")} />
            <address>{accountingContact.contact.address.join(", ")}</address>
          </div>
        </div>
        <div className="accounting-footer-bottom">
          <span>{accountingCopy.C01.copyright_draft}</span>
          <div>
            <Link href="/privacy-policy">Privacy Policy</Link>
            <Link href="/terms-of-use">Terms of Use</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
