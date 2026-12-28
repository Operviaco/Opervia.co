"use client";

import { ArrowRight } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { challenges, invoiceVolumes, sampleMerchant } from "../../lib/corporate/early-access";

export function EarlyAccessForm() {
  const [state,setState] = useState<"idle" | "loading" | "error" | "preview">("idle");
  const [message,setMessage] = useState("");
  const feedback = useRef<HTMLDivElement>(null);
  const busy = useRef(false);
  useEffect(() => { if (state === "error" || state === "preview") feedback.current?.focus(); },[state,message]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy.current) return;
    const values = new FormData(event.currentTarget);
    const selected = values.getAll("challenges");
    if (!selected.length) {
      setMessage("Select at least one supplier invoice challenge.");
      setState("error");
      return;
    }
    busy.current = true;
    setState("loading");
    try {
      const response = await fetch("/api/early-access", {
        method:"POST", headers:{"Content-Type":"application/json"},
        body:JSON.stringify({
          volume:values.get("volume"), challenges:selected, consent:values.has("consent"),
          companyFax:values.get("companyFax"),
        }),
      });
      const result = await response.json() as {status?:string};
      if (!response.ok || result.status !== "validated_preview") throw new Error("Preview could not validate");
      setMessage("Sample submission validated. No registration was created or sent.");
      setState("preview");
    } catch {
      setMessage("We couldn’t validate the sample. Check your selections and try again.");
      setState("error");
    } finally {
      busy.current = false;
    }
  }

  return <form className="co-form" onSubmit={submit}>
    <p className="co-form-note" id="early-access-note">Registration preview. Use the supplied sample details. The form does not collect merchant information.</p>
    <div tabIndex={-1} ref={feedback}>
      {state === "error" && <p className="co-form-error" role="alert">{message}</p>}
      {state === "preview" && <p className="co-form-note" role="status">{message}</p>}
    </div>
    <fieldset disabled={state === "loading"} aria-busy={state === "loading"} aria-describedby="early-access-note">
      <div className="co-form-grid">
        <label>Full name<input value={sampleMerchant.fullName} readOnly /></label>
        <label>Business email<input type="email" value={sampleMerchant.email} readOnly /></label>
        <label>Shopify store URL<input type="url" value={sampleMerchant.store} readOnly /></label>
        <label>Monthly supplier invoice volume<select name="volume" required defaultValue="">
          <option value="" disabled>Select a range</option>{invoiceVolumes.map((range) => <option key={range}>{range}</option>)}
        </select></label>
      </div>
      <fieldset className="co-form-choices"><legend>Biggest supplier invoice challenges</legend>
        {challenges.map(([value,label]) => <label key={value}><input type="checkbox" name="challenges" value={value} />{label}</label>)}
      </fieldset>
      <label className="co-form-comments">Additional comments <span>(optional)</span>
        <textarea readOnly rows={2} value="" placeholder="Optional comments are unavailable in preview." />
      </label>
      <label className="co-form-consent"><input type="checkbox" name="consent" required /><span>I agree to receive early access communications from Opervia if I register when enrollment opens. This preview does not record consent.</span></label>
      <div hidden aria-hidden="true"><label>Fax<input name="companyFax" tabIndex={-1} autoComplete="off" /></label></div>
      <button className="co-button co-button--primary" type="submit">{state === "loading" ? "Validating…" : "Validate sample"}<ArrowRight size={16} aria-hidden="true" /></button>
    </fieldset>
  </form>;
}
