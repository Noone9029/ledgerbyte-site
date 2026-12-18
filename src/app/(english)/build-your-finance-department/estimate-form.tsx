"use client";

import { useState } from "react";
import { useEnquirySubmission } from "@/components/accounting/use-enquiry-submission";
import { isCallbackNumber } from "./calculator";
import styles from "./builder.module.css";

export type EstimateDraft = { message: string; channel: "Email" | "Phone" | "WhatsApp" };

export function EstimateForm({ draft }: { draft: EstimateDraft }) {
  const [whatsApp, setWhatsApp] = useState("");
  const needsWhatsApp = draft.channel === "WhatsApp";
  const message = needsWhatsApp ? draft.message + "\nWhatsApp number: " + whatsApp.trim() : draft.message;
  const { start, edit, submit, status, feedback } = useEnquirySubmission(text => text, message);
  const sending = status === "sending";
  const validNumber = !needsWhatsApp || isCallbackNumber(whatsApp);
  return (
    <details className={styles.online}>
      <summary className="cta button button-amber">Send estimate online</summary>
      <form
        className="accounting-contact-form"
        data-analytics-market="uae"
        aria-label="Send your estimate"
        aria-busy={sending}
        onFocus={start}
        onChange={edit}
        onSubmit={event => {
          if (!draft.message || !validNumber) return event.preventDefault();
          return submit(event);
        }}
        method="post"
        action="/api/contact"
      >
        <p className="helper">We’ll receive the hours, fee and scope above, including any work that needs a separate quote.</p>
        <fieldset disabled={sending}>
          <input type="hidden" name="service" value="Finance Team Cost Estimate" />
          <input type="hidden" name="location" value="United Arab Emirates" />
          <input type="hidden" name="message" value={message} />
          <label>Name <input name="fullName" autoComplete="name" minLength={2} maxLength={100} required /></label>
          <label>Email <input name="email" type="email" autoComplete="email" maxLength={254} required /></label>
          {needsWhatsApp && (
            <label>
              WhatsApp number with country code
              <input
                type="tel" autoComplete="tel" value={whatsApp} maxLength={40} required
                onChange={event => setWhatsApp(event.target.value)}
                aria-invalid={!!whatsApp && !validNumber}
                aria-describedby="whatsapp-number-hint"
              />
              <small id="whatsapp-number-hint">Enter 7 to 15 digits, for example +1 202 555 0100.</small>
            </label>
          )}
          <div className="accounting-honeypot" aria-hidden="true">
            <label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
          </div>
        </fieldset>
        {!draft.message && <p className={styles.notice}><a className="finance-link" href="#callback-number">Enter a valid callback number</a> before sending.</p>}
        <button type="submit" className="cta button button-amber" disabled={!draft.message || !validNumber || sending || status === "success"}>
          {sending ? "Sending…" : "Send enquiry"}
        </button>
        {feedback && <p className={styles.notice} role={status === "error" ? "alert" : "status"}>{feedback}</p>}
      </form>
    </details>
  );
}
