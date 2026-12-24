"use client";

import Script from "next/script";
import Link from "next/link";
import { ArrowUpRight, CircleCheck, ShieldCheck } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { trackEvent } from "../analytics/runtime";
import type { ContactMode } from "../lib/contact/config";

type TurnstileOptions = {
  sitekey: string; action: string; language?: string; size: "flexible" | "compact";
  callback: (token: string) => void;
  "expired-callback": () => void;
  "error-callback": () => void;
};
type Turnstile = { render(node: HTMLElement, options: TurnstileOptions): string; remove(id: string): void };
const context = { cta_location: "contact_page" } as const;
const fields = [
  { id: "fullName", label: "Full name", required: true, max: 100, autoComplete: "name", type: "text" },
  { id: "companyName", label: "Company name", required: false, max: 120, autoComplete: "organization", type: "text" },
  { id: "email", label: "Email address", required: true, max: 254, autoComplete: "email", type: "email" },
] as const;

export function Challenge({ siteKey, revision, onToken, language, labels = {
  heading: "Security check", loading: "Loading security check…",
  failed: "The security check could not load. Reload the page or use the direct email option.",
} }: {
  siteKey: string; revision: number; onToken: (token: string) => void; language?: string;
  labels?: { heading: string; loading: string; failed: string };
}) {
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const target = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const turnstile = (window as Window & { turnstile?: Turnstile }).turnstile;
    const node = target.current;
    if (!ready || !turnstile || !node) return;
    let widget: string | undefined;
    let size: TurnstileOptions["size"] | undefined;
    function fit() {
      if (!node || !turnstile) return;
      const next = node.clientWidth < 300 ? "compact" : "flexible";
      if (size === next) return;
      if (widget !== undefined) {
        turnstile.remove(widget);
        onToken("");
      }
      size = next;
      try {
        widget = turnstile.render(node, {
          sitekey: siteKey, action: "project_inquiry", size, language,
          callback: (value) => { setFailed(false); onToken(value); },
          "expired-callback": () => { onToken(""); },
          "error-callback": () => { onToken(""); setFailed(true); },
        });
      } catch {
        queueMicrotask(() => setFailed(true));
      }
    }

    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(node);
    return () => {
      observer.disconnect();
      if (widget !== undefined) turnstile.remove(widget);
    };
  }, [ready, siteKey, revision, onToken, language]);

  return <div className="contact-challenge">
    <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
      strategy="afterInteractive" onReady={() => setReady(true)} onError={() => setFailed(true)} />
    <p><ShieldCheck size={16} aria-hidden="true" />{labels.heading}</p>
    {!ready && !failed && <p className="contact-small" role="status">{labels.loading}</p>}
    <div ref={target} />
    {failed && <p className="contact-small" role="status">{labels.failed}</p>}
  </div>;
}

type Reply = { status?: "accepted" | "preview"; acknowledgement?: "accepted" | "unconfirmed"; message?: string; fields?: Record<string, string> };

export function ContactForm({ mode, siteKey }: { mode: ContactMode; siteKey?: string }) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [result, setResult] = useState<Reply | null>(null);
  const [token, setToken] = useState("");
  const [revision, setRevision] = useState(0);
  const submitting = useRef(false);
  const sent = useRef(false);
  const outcome = useRef<HTMLDivElement>(null);
  useEffect(() => { if (error || result) outcome.current?.focus(); }, [error, result]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (mode === "off" || submitting.current || sent.current) return;
    if (mode === "live" && !token) {
      setError("Complete the security check before submitting.");
      return;
    }
    const form = event.currentTarget;
    const data = new FormData(form);
    const values = Object.fromEntries([...fields.map((field) => field.id), "description", "companyFax"]
      .map((name) => [name, String(data.get(name) ?? "")]));
    submitting.current = true;
    setPending(true);
    setError("");
    setFieldErrors({});
    if (mode === "live") trackEvent("project_inquiry_started", context, { once: true });
    try {
      const response = await fetch("/api/contact", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, privacy: data.get("privacy") === "on", token }),
      });
      const reply = await response.json() as Reply;
      const expectedStatus = mode === "live" ? "accepted" : "preview";
      if (response.ok && reply.status === expectedStatus) {
        sent.current = true;
        form.reset();
        setResult(reply);
        if (mode === "live" && reply.status === "accepted") {
          trackEvent("project_inquiry_submitted", context);
        }
      } else {
        setError(reply.message ?? "We could not confirm receipt. Please try again or use the direct email option.");
        setFieldErrors(reply.fields ?? {});
      }
    } catch {
      setError("We could not confirm receipt. Please try again or use the direct email option.");
    } finally {
      submitting.current = false;
      setPending(false);
      setToken("");
      setRevision((previous) => previous + 1);
    }
  }

  function fieldError(id: string) {
    return fieldErrors[id] ? <p className="contact-field-error" id={id + "-error"}>{fieldErrors[id]}</p> : null;
  }
  const fieldA11y = (id: string) => ({
    "aria-invalid": Boolean(fieldErrors[id]), "aria-describedby": fieldErrors[id] ? id + "-error" : undefined,
  });

  if (result) return <div className="contact-success" role="status" ref={outcome} tabIndex={-1}>
    <CircleCheck size={24} aria-hidden="true" />
    <h2>{result.status === "preview" ? "Preview submission complete" : "Inquiry submitted"}</h2>
    <p>{result.status === "preview" ? "The form passed server-side validation in preview mode. No email was sent."
      : result.acknowledgement === "accepted"
        ? "Your inquiry was accepted for processing. A confirmation email was queued separately."
        : "Your inquiry was accepted for processing. The confirmation email could not be confirmed. There is no need to submit again."}</p>
  </div>;

  return <form className="contact-form" method="post" action="/api/contact" onSubmit={submit}
    onChange={() => { if (mode === "live") trackEvent("project_inquiry_started", context, { once: true }); }}>
    <div className="section-heading"><h2>Let&apos;s discuss your project.</h2><p>Tell us what you have in mind. We&apos;ll take it from there.</p></div>
    {mode === "off" && <p className="contact-banner" role="status">Online inquiries are unavailable. Use the direct email option to contact us.</p>}
    {mode === "preview" && <p className="contact-banner">Private preview. This form validates submissions without sending email.</p>}
    <noscript><p className="contact-banner">Use the direct email option when JavaScript is disabled.</p></noscript>
    {error && <div className="contact-errors" role="alert" tabIndex={-1} ref={outcome}>
      <strong>{error}</strong>
      {Object.keys(fieldErrors).length > 0 && <ul>
        {Object.entries(fieldErrors).map(([id, text]) => <li key={id}><a href={`#contact-${id}`}>{text}</a></li>)}
      </ul>}
    </div>}
    <fieldset disabled={pending || mode === "off"} aria-busy={pending}>
      <legend className="sr-only">Project inquiry</legend>
      <div className="contact-form-grid">
        {fields.map((field) => (
          <div className={field.id === "email" ? "contact-field contact-full" : "contact-field"} key={field.id}>
            <label htmlFor={`contact-${field.id}`}>{field.label} {field.required ? null : <small>Optional</small>}</label>
            <input id={`contact-${field.id}`} name={field.id} required={field.required} maxLength={field.max}
              type={field.type} autoComplete={field.autoComplete} {...fieldA11y(field.id)} />
            {fieldError(field.id)}
          </div>
        ))}
        <div className="contact-field contact-full">
          <label htmlFor="contact-description">How can we help?</label>
          <textarea id="contact-description" name="description" required maxLength={3000} rows={4}
            placeholder="Tell us a little about your business, project, or the problem you'd like to solve."
            {...fieldA11y("description")} />
          {fieldError("description")}
        </div>
      </div>
      <div hidden><label htmlFor="company-fax">Company fax</label><input id="company-fax" name="companyFax" tabIndex={-1} autoComplete="off" /></div>
      <div className="contact-privacy">
        <input type="checkbox" id="contact-privacy" name="privacy" required {...fieldA11y("privacy")} />
        <label htmlFor="contact-privacy">I acknowledge the <Link href="/privacy">privacy policy</Link>.</label>
        {fieldError("privacy")}
      </div>
      {mode === "live" && siteKey && <Challenge siteKey={siteKey} revision={revision} onToken={setToken} />}
      <button type="submit" className="button button-primary contact-submit">
        {pending ? "Sending…" : "Send Message"} <ArrowUpRight size={16} aria-hidden="true" />
      </button>
      <span className="sr-only" role="status">{pending ? "Submitting your inquiry." : ""}</span>
    </fieldset>
  </form>;
}
