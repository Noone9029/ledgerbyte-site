import Link from "next/link";
import { ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import { Brand } from "@/components/layout/brand";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { accountingGroups, serviceDirectory } from "@/content/accounting";
import { eventsPage, projectOffers } from "@/content/project-offers";
import { BookingLink } from "./project-actions";
import { NavigationBehaviour } from "./navigation-behaviour";

function Navigation({ mobile = false }: { mobile?: boolean }) {
  return (
    <>
      <details className="accounting-services-menu">
        <summary>
          Services <span aria-hidden="true">+</span>
        </summary>
        <div className="accounting-mega">
          {projectOffers.map(offer => (
            <Link key={offer.id} href={offer.href}>{offer.label}<ArrowUpRight aria-hidden="true" /></Link>
          ))}
          <Link href={eventsPage.href}>{eventsPage.label}<ArrowUpRight aria-hidden="true" /></Link>
          <Link className="accounting-menu-all" href="/finance/services">
            All {serviceDirectory.length} services
            <ArrowUpRight aria-hidden="true" />
          </Link>
          <Link href="/build-your-finance-department">
            UAE cost estimate
            <ArrowUpRight aria-hidden="true" />
          </Link>
          <div>
            {accountingGroups.map((group) => {
              const links = serviceDirectory
                  .filter((s) => s.group === group && !projectOffers.some(offer => offer.name === s.title))
                  .map((service) => (
                    <Link
                      key={service.slug}
                      href={`/finance/services/${service.slug}`}
                    >
                      {service.title}
                    </Link>
                  ));
              return mobile ? (
                <details key={group} className="accounting-menu-group">
                  <summary>{group}</summary>
                  {links}
                </details>
              ) : (
                <section key={group}><h2>{group}</h2>{links}</section>
              );
            })}
          </div>
          <Link href="/uae-vat">
            UAE VAT return filing
            <ArrowUpRight aria-hidden="true" />
          </Link>
        </div>
      </details>
      <Link href="/contact">Contact</Link>
      <Link href="/about">About us</Link>
      <Link href="/how-we-work">How we work</Link>
      <Link href="/insights">Insights</Link>
      <Link href="/regions">Markets</Link>
    </>
  );
}
export function AccountingHeader() {
  return (
    <header className="accounting-header">
      <div className="accounting-header-inner">
        <Brand />
        <nav className="accounting-desktop-nav" aria-label="Primary navigation">
          <Navigation />
        </nav>
        <div className="accounting-header-actions">
          <BookingLink className="button button-amber accounting-header-cta" />
          <BookingLink className="button button-amber mobile-booking" label="Book a call" />
          <ThemeToggle />
          <details className="accounting-mobile-nav">
            <summary aria-label="Navigation menu">
              <span className="menu-open-icon" aria-hidden="true">☰</span>
              <span className="menu-close-icon" aria-hidden="true">×</span>
            </summary>
            <nav aria-label="Mobile navigation">
              <Navigation mobile />
              <div className="menu-theme"><ThemeToggle /></div>
              <BookingLink className="button button-amber" />
            </nav>
          </details>
        </div>
      </div>
      <NavigationBehaviour />
    </header>
  );
}
