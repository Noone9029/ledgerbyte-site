"use client";

import { useRef, useState, type FormEvent } from "react";
import { trackEvent } from "@/lib/analytics";
import { useHydrated } from "@/lib/use-hydrated";

const deliveryFailure =
  "We could not send your enquiry. Please try again or contact us by email.";
const acceptedFeedback =
  "Your enquiry has been accepted for email delivery. Please keep this page if you need your entered details.";
const safeFailures = new Set([
  deliveryFailure,
  "Please check the required fields and try again.",
  "Please wait before trying again, or contact us by email.",
  "Email delivery is unavailable. Please email info@ledgerbyte.io or choose WhatsApp.",
]);

export function useEnquirySubmission(say: (text: string) => string, context = "") {
  const enhanced = useHydrated();
  const [fallbackService, setFallbackService] = useState("");
  const [submittedContext, setSubmittedContext] = useState("");
  const [status, setStatus] = useState<
    "idle" | "sending" | "success" | "error"
  >("idle");
  const [feedback, setFeedback] = useState("");
  const startedAt = useRef(0);
  const hasStarted = useRef(false);
  const inFlight = useRef(false);
  const acceptedPayload = useRef<string | null>(null);
  function start() {
    if (!startedAt.current) startedAt.current = Date.now();
    if (!hasStarted.current) {
      hasStarted.current = true;
      trackEvent("contact_form_start");
    }
  }
  function edit() {
    start();
    if (!inFlight.current) {
      setStatus("idle");
      setFeedback("");
    }
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!enhanced || inFlight.current) return;
    // An autofilled form can be submitted without a focus or change event.
    start();
    const form = new FormData(event.currentTarget);
    const payload = Object.fromEntries(form.entries());
    setFallbackService(String(payload.service || ""));
    setSubmittedContext(context);
    const payloadKey = JSON.stringify(payload);
    if (acceptedPayload.current === payloadKey) {
      setStatus("success");
      setFeedback(say(acceptedFeedback));
      return;
    }
    inFlight.current = true;
    setStatus("sending");
    setFeedback("");
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 20000);
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...payload, startedAt: startedAt.current }),
        signal: controller.signal,
      });
      if (!response.headers.get("content-type")?.includes("application/json"))
        throw new Error();
      const result = (await response.json()) as {
        message?: string;
        enquiryId?: string;
      };
      if (
        !response.ok ||
        typeof result.enquiryId !== "string" ||
        !result.enquiryId
      ) {
        trackEvent("contact_form_failed");
        setStatus("error");
        setFeedback(
          result.message && safeFailures.has(result.message)
            ? say(result.message)
            : say(deliveryFailure),
        );
        return;
      }
      acceptedPayload.current = payloadKey;
      setStatus("success");
      setFeedback(say(acceptedFeedback));
      trackEvent("generate_lead", { method: "email" });
    } catch {
      trackEvent("contact_form_failed");
      setStatus("error");
      setFeedback(say(deliveryFailure));
    } finally {
      window.clearTimeout(timeout);
      inFlight.current = false;
    }
  }
  // The calculator can change while the previous estimate is being sent.
  const current = status === "sending" || submittedContext === context;
  return {
    enhanced, start, edit, submit, fallbackService,
    status: current ? status : "idle",
    feedback: current ? feedback : "",
  };
}
