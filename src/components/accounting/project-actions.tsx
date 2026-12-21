import Link from "next/link";
import { ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import { introCallHref, introCallLabel } from "@/content";
import { serviceContactHref } from "@/content/accounting";
import { cfo, eventsPage, type ProjectOffer } from "@/content/project-offers";
import { pageWhatsAppLinks } from "@/lib/page-enquiry";
import { serviceWhatsAppHref } from "@/lib/enquiry-options";

export function BookingLink({ className = "button button-amber", label = introCallLabel, offerId }: {
  className?: string;
  label?: string;
  offerId?: ProjectOffer["id"] | typeof eventsPage.id;
}) {
  return (
    <a className={className} data-analytics-offer={offerId} href={introCallHref} target="_blank" rel="noreferrer">
      {label} <ArrowUpRight aria-hidden="true" />
    </a>
  );
}

export function ProjectActions({ offer, events = false, sample = false }: {
  offer: ProjectOffer; events?: boolean; sample?: boolean;
}) {
  return (
    <div className="hero-actions" data-analytics-offer={events ? eventsPage.id : offer.id}>
      {offer.id === cfo.id ? <BookingLink /> : (
        <Link className="button button-amber" href={serviceContactHref(offer.id)}>
          {offer.cta} <ArrowUpRight aria-hidden="true" />
        </Link>
      )}
      {sample && <Link className="text-link" href={`${cfo.href}#sample-report`}>See a sample monthly report <ArrowUpRight aria-hidden="true" /></Link>}
      <a className="text-link" href={events ? pageWhatsAppLinks[eventsPage.href] : serviceWhatsAppHref(offer.name)} target="_blank" rel="noreferrer">
        Ask on WhatsApp <ArrowUpRight aria-hidden="true" />
      </a>
    </div>
  );
}
