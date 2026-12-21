"use client";
import { introCallHref, introCallLabel } from "@/content";
import { useEnquirySubmission } from "./use-enquiry-submission";
import arabicDrafts from "@/content/seo-drafts/contact-ar-ui.json";
import { enquiryDimensions, enquiryMarket, financeEnquiryChoices, selectedCampaign, selectedOffer, serviceEmailHref, serviceWhatsAppHref } from "@/lib/enquiry-options";
import { useEnquiryService } from "./enquiry-channels";

export function AccountingContactForm({
  initialService, initialMarket = "", locale = "en",
}: {
  initialService: string; initialMarket?: string; locale?: "en" | "ar";
}) {
  const selection = useEnquiryService();
  const service = selection?.service ?? initialService;
  const dimensions = enquiryDimensions(service, selection?.market ?? initialMarket);
  const offer = selectedOffer(service);
  const campaign = selectedCampaign(service);
  const ar = locale === "ar";
  const say = (en: string) => ar ? (arabicDrafts.labels[en as keyof typeof arabicDrafts.labels] || en) : en;
  const { enhanced, start, edit, submit, status, feedback, fallbackService } = useEnquirySubmission(say);
  return (
    <>
      <form
        className="accounting-contact-form"
        data-analytics-market={dimensions.market}
        data-analytics-service={dimensions.service}
        data-analytics-offer={dimensions.offerId}
        hidden={!enhanced}
        method="post"
        action="/api/contact"
        aria-busy={status === "sending"}
        onSubmit={submit}
        onFocus={start}
        onChange={edit}
      >
        <fieldset disabled={status === "sending"}>
          <div className="accounting-form-grid">
            <label>
              {say("Name")} <span aria-hidden="true">*</span>
              <input
                name="fullName"
                autoComplete="name"
                required
                minLength={2}
                maxLength={100}
              />
            </label>
            <label>
              {say("Email")} <span aria-hidden="true">*</span>
              <input
                type="email"
                name="email"
                autoComplete="email"
                required
                maxLength={254}
              />
            </label>
            <label>
              {say("Business location")} <span aria-hidden="true">*</span>
              <input
                name="location"
                defaultValue={initialMarket}
                onChange={(event) => selection?.setMarket(enquiryMarket(event.target.value))}
                aria-describedby={initialMarket ? "enquiry-market-hint" : undefined}
                autoComplete="country-name"
                required
                minLength={2}
                maxLength={100}
              />
              {initialMarket && <small id="enquiry-market-hint">Suggested market. Edit here.</small>}
            </label>
            <label>
              {say("Support you need")} <span aria-hidden="true">*</span>
              <select
                name="service"
                onChange={(event) => selection?.setService(event.target.value)}
                aria-describedby={offer ? "enquiry-offer-scope" : undefined}
                required
                defaultValue={
                  financeEnquiryChoices.includes(initialService) ? initialService : ""
                }
              >
                <option value="" disabled>
                  {say("Choose a service")}
                </option>
                {financeEnquiryChoices.map((service) => (
                  <option key={service} value={service}>{ar ? (arabicDrafts.services[service as keyof typeof arabicDrafts.services] || service) : service}</option>
                ))}
              </select>
              {offer && <small id="enquiry-offer-scope">{offer.fit}</small>}
            </label>
          </div>
          <label>
            {say("Company")} <small>{say("(optional)")}</small>
            <input
              name="companyName"
              autoComplete="organization"
              maxLength={120}
            />
          </label>
          {campaign && (
            <p id="enquiry-campaign-hint" className="accounting-privacy-hint">
              {campaign.request} {campaign.privacy}
            </p>
          )}
          <label>
            {say("What would you like help with?")} <small>{say("(optional)")}</small>
            <textarea
              name="message"
              aria-describedby={campaign ? "enquiry-campaign-hint" : undefined}
              rows={5}
              maxLength={2000}
              placeholder={campaign?.prompts.join("\n") ?? say("Briefly describe your needs and the period or task involved.")}
            />
          </label>
          <div className="accounting-honeypot" aria-hidden="true">
            <label>
              Website
              <input name="website" tabIndex={-1} autoComplete="off" />
            </label>
          </div>
        </fieldset>
        <p className="accounting-privacy-hint">
          {say("Please do not include account credentials, financial documents, payroll details or sensitive personal information. Secure document intake will be agreed separately.")}
        </p>
        <button
          className="button button-amber"
          type="submit"
          disabled={status === "sending" || status === "success"}
        >
          {say(status === "sending" ? "Sending…" : "Send enquiry")}
          <span aria-hidden="true">↗</span>
        </button>
        {feedback && (
          <div
            className={`accounting-form-feedback ${status}`}
            role={status === "error" ? "alert" : "status"}
          >
            <p>{feedback}</p>
            {status === "success" && !ar && <a className="button button-amber" href={introCallHref} target="_blank" rel="noreferrer">{introCallLabel} ↗</a>}
            {status === "error" && <div className="hero-actions">
              <a className="text-link" href={serviceEmailHref(fallbackService, selection?.market)}>info@ledgerbyte.io</a>
              <a className="text-link" href={serviceWhatsAppHref(fallbackService, selection?.market)} target="_blank" rel="noreferrer">WhatsApp ↗</a>
            </div>}
          </div>
        )}
      </form>
      <noscript>
        <p>
          {say("To send an enquiry, please email")} <a href={serviceEmailHref(initialService, initialMarket)}>info@ledgerbyte.io</a> {say("or use the WhatsApp link on this page.")}
        </p>
      </noscript>
    </>
  );
}
