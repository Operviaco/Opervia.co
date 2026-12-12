"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore, type ComponentProps, type ReactNode } from "react";
import { accepted, denied, parseConsent, preferencesEvent, type AnalyticsPages, type Consent, type EventName, type EventPayloads, type ProductName } from "./contract";
import { consentSnapshot, initialize, refreshConsent, saveConsent, setPage, subscribeConsent, trackEvent } from "./runtime";

export function Analytics({ id, campaigns, advertisingTags, origin, pages }: {
  id: string; campaigns: string; advertisingTags: boolean; origin: string; pages: AnalyticsPages;
}) {
  const pathname = usePathname();
  const snapshot = useSyncExternalStore(subscribeConsent, consentSnapshot, () => "pending");
  const dialog = useRef<HTMLDialogElement>(null);
  const [pref, setPref] = useState<Consent>(denied);

  useEffect(() => {
    const route = Object.hasOwn(pages, pathname) ? pages[pathname] : undefined;
    initialize(id, campaigns, advertisingTags, origin, pathname, route);
    refreshConsent();
    setPage(pathname, route, origin);
    const trackRoute = () => {
      if (route?.page_type === "product" && route.product_name) trackEvent("product_view", { product_name: route.product_name }, { once: true });
      if (route?.solution_name) trackEvent("solution_view", { solution_name: route.solution_name }, { once: true });
      if (route?.tool_name && route.tool_category) trackEvent("tool_view", { tool_name: route.tool_name, tool_category: route.tool_category }, { once: true });
      if (route?.showcase_name) trackEvent("showcase_view", { showcase_name: route.showcase_name }, { once: true });
    };
    // Consent may be granted after an initial landing-page visit.
    const unsubscribe = subscribeConsent(trackRoute);
    trackRoute();
    return unsubscribe;
  }, [id, campaigns, advertisingTags, origin, pages, pathname]);

  useEffect(() => {
    const open = () => {
      setPref(parseConsent(consentSnapshot()) ?? denied);
      if (!dialog.current?.open) dialog.current?.showModal();
    };
    const onVisible = () => { if (!document.hidden) refreshConsent(); };
    window.addEventListener(preferencesEvent, open);
    window.addEventListener("focus", refreshConsent);
    window.addEventListener("pageshow", refreshConsent);
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.removeEventListener(preferencesEvent, open);
      window.removeEventListener("focus", refreshConsent);
      window.removeEventListener("pageshow", refreshConsent);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, []);

  function choose(choice: Consent) {
    if (saveConsent(choice)) dialog.current?.close();
  }

  return <>
    {(snapshot === "undecided" || snapshot === "blocked") && (
      <section className="op-consent-banner" aria-labelledby="op-consent-title">
        <div>
          <h2 id="op-consent-title">Your cookie choices</h2>
          <p>With your permission, we use Google tags to measure site usage and ad performance. Review our <Link href="/privacy">privacy and cookie policy</Link>.</p>
          {snapshot === "blocked" && <p role="alert">Your browser couldn’t save cookie settings. Optional tracking stays off.</p>}
        </div>
        <div className="op-consent-actions">
          <button type="button" onClick={() => choose(accepted)}>Accept</button>
          <button type="button" onClick={() => choose(denied)}>Reject</button>
          <CookieSettings label="Manage Preferences" />
        </div>
      </section>
    )}

    <dialog ref={dialog} className="op-consent-dialog" aria-labelledby="op-preferences-title">
      <form onSubmit={(event) => { event.preventDefault(); choose(pref); }}>
        <h2 id="op-preferences-title">Cookie preferences</h2>
        <p>Changes apply across Opervia’s websites. Essential storage keeps your choices and the website working.</p>
        <fieldset>
          <legend>Optional purposes</legend>
          <label>
            <input type="checkbox" name="analytics" checked={pref.analytics} onChange={(e) => setPref({ ...pref, analytics: e.target.checked })} />
            <span><strong>Analytics</strong><small>Measure visits and feature usage.</small></span>
          </label>
          <label>
            <input type="checkbox" name="ads" checked={pref.ads} onChange={(e) => setPref({ ...pref, ads: e.target.checked, personalization: e.target.checked && pref.personalization })} />
            <span><strong>Advertising measurement</strong><small>Measure which ads lead to a visit or demo.</small></span>
          </label>
          <label>
            <input type="checkbox" name="personalization" disabled={!pref.ads} checked={pref.personalization} onChange={(e) => setPref({ ...pref, personalization: e.target.checked })} />
            <span><strong>Personalized advertising</strong><small>Allow ads to be tailored to you. Requires advertising measurement.</small></span>
          </label>
        </fieldset>
        {snapshot === "blocked" && <p role="alert">Cookie settings could not be saved. Optional tracking stays off.</p>}
        <div className="op-consent-actions">
          <button type="button" onClick={() => dialog.current?.close()}>Cancel</button>
          <button type="submit" className="op-consent-primary">Save Preferences</button>
        </div>
      </form>
    </dialog>
  </>;
}

export function CookieSettings({ label = "Cookie settings", className }: { label?: string; className?: string }) {
  const snapshot = useSyncExternalStore(subscribeConsent, consentSnapshot, () => "pending");
  if (snapshot === "pending") return null;
  return <button type="button" className={className ?? "op-cookie-settings"}
    onClick={() => window.dispatchEvent(new Event(preferencesEvent))}>{label}</button>;
}

type TrackedLinkProps<E extends EventName> = Omit<ComponentProps<typeof Link>, "onClick" | "children"> & {
  analyticsEvent: E;
  parameters: EventPayloads[E];
  children: ReactNode;
};

export function TrackedLink<E extends EventName>({ analyticsEvent, parameters, href, ...props }: TrackedLinkProps<E>) {
  const track = () => { trackEvent(analyticsEvent, parameters); };
  if (typeof href === "string" && (/^https:\/\//.test(href) || href.startsWith("mailto:"))) {
    const { className, children, target, rel, "aria-label": ariaLabel } = props;
    return <a className={className} href={href} target={target} rel={rel} aria-label={ariaLabel} onClick={track}
      onAuxClick={(event) => { if (event.button === 1) track(); }}>{children}</a>;
  }
  return <Link {...props} href={href} onClick={track} onAuxClick={(event) => { if (event.button === 1) track(); }} />;
}

export function ProductImpression({ product, children }: { product: ProductName; children: ReactNode }) {
  const element = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!element.current || !("IntersectionObserver" in window)) return;
    let inView = false;
    const report = () => { if (inView) trackEvent("product_view", { product_name: product }, { once: true }); };
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      report();
    }, { threshold: 0.25 });
    observer.observe(element.current);
    const unsubscribe = subscribeConsent(report);
    return () => { observer.disconnect(); unsubscribe(); };
  }, [product]);
  return <article ref={element} className="product-card">{children}</article>;
}
