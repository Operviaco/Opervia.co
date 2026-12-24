"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowRight } from "lucide-react";
import { trackEvent } from "../../analytics/runtime";
import { Challenge } from "../contact-form";
import type { ContactMode } from "../../lib/contact/config";
import { formCopy, formFields } from "../../lib/trade/form-copy";
import { categories, tradePath, type Locale } from "../../lib/trade/routes";

const context = { cta_location: "contact_page" } as const;

export function InquiryForm({ locale, mode, siteKey, categoryNames }: {
  locale: Locale; mode: ContactMode; siteKey?: string; categoryNames: string[];
}) {
  const t = formCopy[locale];
  const [error, setError] = useState("");
  const [invalid, setInvalid] = useState<string[]>([]);
  const [result, setResult] = useState<"accepted" | "preview">();
  const [pending, setPending] = useState(false);
  const [token, setToken] = useState("");
  const [revision, setRevision] = useState(0);
  const busy = useRef(false);
  const outcome = useRef<HTMLDivElement>(null);
  useEffect(() => { if (error || result) outcome.current?.focus(); }, [error, result]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy.current || mode === "off" || result) return;
    if (mode === "live" && !token) {
      setError(t.securityRequired);
      outcome.current?.focus();
      return;
    }
    const data = new FormData(event.currentTarget);
    const values = Object.fromEntries([...formFields.map(({ id }) => id), "companyFax"]
      .map((name) => [name, String(data.get(name) ?? "")]));
    busy.current = true;
    setPending(true);
    setError("");
    setInvalid([]);
    try {
      const response = await fetch("/api/sourcing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, locale, token, privacy: data.has("privacy") }),
      });
      const reply = await response.json() as { status?: string; fields?: Record<string, unknown> };
      const expected = mode === "live" ? "accepted" : "preview";
      if (response.ok && reply.status === expected) {
        setResult(expected);
        if (expected === "accepted") trackEvent("project_inquiry_submitted", context);
      } else {
        setInvalid(Object.keys(reply.fields ?? {}));
        setError(response.status === 422 ? t.fieldError : response.status === 429 ? t.rate : response.status === 403 ? t.securityRequired : t.error);
      }
    } catch {
      setError(t.error);
    } finally {
      busy.current = false;
      setPending(false);
      setToken("");
      setRevision((value) => value + 1);
    }
  }

  if (result) return <div ref={outcome} tabIndex={-1} role="status" className="trade-form-feedback">
    {result === "accepted" ? t.success : t.previewSuccess}
  </div>;

  return <form className="trade-form" onSubmit={submit} onChange={() => {
    if (mode === "live") trackEvent("project_inquiry_started", context, { once: true });
  }}>
    {mode === "preview" && <p className="trade-form-feedback">{t.preview}</p>}
    {mode === "off" && <p className="trade-form-feedback">{t.disabled}</p>}
    <noscript><p className="trade-form-feedback">{t.noScript}</p></noscript>
    <div ref={outcome} tabIndex={-1}>{error && <p role="alert" className="trade-form-error">{error}</p>}</div>
    <fieldset disabled={mode === "off" || pending} aria-busy={pending}>
      <div className="trade-form-grid">
        {formFields.map((field) => {
          const { id, max } = field;
          const type = "type" in field ? field.type : "text";
          const optional = "optional" in field && field.optional;
          const bad = invalid.includes(id);
          const shared = { id, name:id, required:!optional, "aria-invalid":bad || undefined, "aria-describedby":bad ? `${id}-error` : undefined };
          return <div className={("wide" in field && field.wide) ? "trade-field trade-field-wide" : "trade-field"} key={id}>
            <label htmlFor={id}>{t.labels[id]} {optional && <span>({t.optional})</span>}</label>
            {type === "select" ? <select {...shared} defaultValue=""><option value="" disabled>{t.choose}</option>
              {categories.map((item, index) => <option key={item} value={item}>{categoryNames[index]}</option>)}
            </select> : type === "textarea" ? <textarea {...shared} maxLength={max} rows={4} /> :
              <input {...shared} maxLength={max} type={type === "quantity" ? "text" : type}
                inputMode={type === "quantity" ? "numeric" : undefined}
                pattern={type === "quantity" ? "[1-9][0-9]{0,8}" : undefined}
                autoComplete={"auto" in field ? field.auto : undefined} />}
            {bad && <small id={`${id}-error`}>{t.fieldError}</small>}
          </div>;
        })}
      </div>
      <div hidden aria-hidden="true"><label>Fax<input name="companyFax" tabIndex={-1} autoComplete="off" /></label></div>
      <div className="trade-checkbox">
        <input id="privacy" type="checkbox" name="privacy" required aria-invalid={invalid.includes("privacy") || undefined}
          aria-describedby={invalid.includes("privacy") ? "privacy-error" : undefined} />
        <label htmlFor="privacy">{t.privacy}</label>
        <a href={tradePath(locale, "privacy")} target="_blank" rel="noopener noreferrer">{locale === "ja" ? "ポリシーを読む" : locale === "tr" ? "Politikayı okuyun" : "Read the policy"}</a>
        {invalid.includes("privacy") && <small id="privacy-error">{t.fieldError}</small>}
      </div>
      {mode === "live" && siteKey && <Challenge siteKey={siteKey} revision={revision} onToken={setToken} language={locale} labels={t.security} />}
      <button className="trade-button" type="submit">{pending ? t.sending : t.send}<ArrowRight size={16} aria-hidden="true" /></button>
    </fieldset>
  </form>;
}
