"use client";

import {
  approvedCampaigns, attributionCookie, cleanAttribution, cleanEvent, consentCookie,
  consentEvent, consentSignals, cookieValue, denied, encodeConsent, eventAllowed, eventFieldDefaults,
  firstPartyDomain, parseConsent, type Attribution, type Consent, type EventName, type EventPayloads, type PageDefinition,
} from "./contract";

type Page = PageDefinition & { path: string; location: string };
type Runtime = {
  id: string;
  advertisingTags: boolean;
  choice: Consent | null;
  failed: boolean;
  started: boolean;
  page: Page | null;
  seen: Set<string>;
  campaign: Attribution;
  campaigns: ReadonlySet<string>;
  capturedQuery: string | null;
};
type AnalyticsWindow = Window & { dataLayer?: unknown[]; __operviaAnalytics?: Runtime };
const consentAge = 60 * 60 * 24 * 180;
const attributionAge = 60 * 30;
const scriptId = "opervia-google-tag-manager";

function getWindow() {
  return typeof window === "undefined" ? undefined : window as AnalyticsWindow;
}

function dataLayer(w: AnalyticsWindow) {
  return (w.dataLayer ??= []);
}

// Google Consent Mode expects the gtag command to be pushed as an arguments object.
function gtag(command: "consent" | "set", name: string, value: unknown) {
  const w = getWindow();
  if (w && command && name && value !== undefined) {
    // eslint-disable-next-line prefer-rest-params -- Google's data layer consumes gtag commands as Arguments objects.
    dataLayer(w).push(arguments);
  }
}

function readCookies() {
  try { return document.cookie; }
  catch { return ""; }
}

function cookie(name: string, value: string, maxAge: number, domain = firstPartyDomain(location.hostname)) {
  const scope = domain ? `; Domain=${domain}` : "";
  document.cookie = `${name}=${value}; Path=/; Max-Age=${maxAge}; SameSite=Lax${scope}${location.protocol === "https:" ? "; Secure" : ""}`;
}

function removeCookie(name: string) {
  cookie(name, "", 0, "");
  if (firstPartyDomain(location.hostname)) cookie(name, "", 0);
}

function clearGoogleCookies(previous: Consent, next: Consent) {
  for (const pair of readCookies().split(/;\s*/)) {
    const key = pair.split("=")[0];
    if ((!next.analytics && previous.analytics && /^_ga(?:_[A-Za-z0-9_]+)?$|^_gid$/.test(key)) ||
      (!next.ads && previous.ads && /^_gcl(?:_[A-Za-z0-9_]+)+$/.test(key))) removeCookie(key);
  }
  if (!next.analytics && !next.ads) removeCookie(attributionCookie);
}

function optional(choice: Consent | null) { return Boolean(choice && (choice.analytics || choice.ads)); }

function loadContainer(w: AnalyticsWindow, state: Runtime) {
  if (state.started || document.getElementById(scriptId)) return;
  state.started = true;
  // Standard GTM bootstrap, delayed until consent in basic mode.
  dataLayer(w).push({ "gtm.start": Date.now(), event: "gtm.js" });
  const script = document.createElement("script");
  script.id = scriptId;
  script.async = true;
  script.referrerPolicy = "no-referrer";
  script.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(state.id)}`;
  (document.head || document.documentElement).appendChild(script);
}

function readCampaign(state: Runtime) {
  if (!optional(state.choice)) return {};
  const query = window.location.search;
  if (state.capturedQuery !== query) {
    state.capturedQuery = query;
    const current = cleanAttribution(new URLSearchParams(query), state.campaigns);
    if (Object.keys(current).length) {
      state.campaign = current;
      try { cookie(attributionCookie, encodeURIComponent(new URLSearchParams(Object.entries(current)).toString()), attributionAge); } catch { /* In-memory attribution still works. */ }
      return current;
    }
  }
  try {
    const saved = decodeURIComponent(cookieValue(readCookies(), attributionCookie) ?? "");
    state.campaign = cleanAttribution(new URLSearchParams(saved), state.campaigns);
  } catch { state.campaign = {}; }
  return state.campaign;
}

function notify() { window.dispatchEvent(new Event(consentEvent)); }

function applyConsent(w: AnalyticsWindow, state: Runtime, choice: Consent | null, explicit = false) {
  const before = state.choice ?? denied;
  const next = choice ?? denied;
  state.choice = choice;
  if (explicit || choice || optional(before)) gtag("consent", "update", consentSignals(next));
  const reduced = (before.analytics && !next.analytics) || (before.ads && !next.ads) || (before.personalization && !next.personalization);
  if (reduced) {
    try { clearGoogleCookies(before, next); } catch { /* Cookie access can be blocked. */ }
  }
  if (optional(next)) {
    readCampaign(state);
    if (next.analytics || (next.ads && state.advertisingTags)) loadContainer(w, state);
  } else {
    state.campaign = {};
    state.capturedQuery = null;
  }
  // A fresh document removes tags already loaded under the previous, broader choice.
  if (reduced && state.started) {
    state.failed = true;
    w.location.reload();
    return;
  }
  pageView(w, state);
  notify();
}

function setGooglePage(location: string) {
  // Google-generated events also inherit the allowlisted location.
  gtag("set", "page_location", location);
  gtag("set", "page_referrer", "");
}

export function initialize(id: string, campaignConfig: string, advertisingTags: boolean, origin: string, path: string, route?: PageDefinition) {
  const w = getWindow();
  if (!w || w.location.origin !== origin || w.__operviaAnalytics) return;
  const state: Runtime = {
    id, advertisingTags, choice: null, failed: false, started: false, seen: new Set(),
    page: route ? { ...route, path, location: new URL(path, origin).href } : null,
    campaign: {}, campaigns: approvedCampaigns(campaignConfig), capturedQuery: null,
  };
  w.__operviaAnalytics = state;
  gtag("consent", "default", consentSignals(denied));
  gtag("set", "ads_data_redaction", true);
  gtag("set", "url_passthrough", false);
  setGooglePage(state.page?.location ?? new URL("/", origin).href);
  applyConsent(w, state, parseConsent(cookieValue(readCookies(), consentCookie)));
}

export function refreshConsent() {
  const w = getWindow();
  const state = w?.__operviaAnalytics;
  if (!w || !state || state.failed) return;
  const stored = parseConsent(cookieValue(readCookies(), consentCookie));
  if ((stored && encodeConsent(stored)) !== (state.choice && encodeConsent(state.choice))) applyConsent(w, state, stored);
}

export function saveConsent(choice: Consent) {
  const w = getWindow();
  const state = w?.__operviaAnalytics;
  if (!w || !state) return false;
  const token = encodeConsent(choice);
  try {
    cookie(consentCookie, token, consentAge);
    if (cookieValue(readCookies(), consentCookie) === token) {
      state.failed = false;
      applyConsent(w, state, parseConsent(token), true);
      return true;
    }
  } catch { /* Blocked cookies must not enable tracking. */ }
  state.failed = true;
  applyConsent(w, state, null, true);
  return false;
}

export function consentSnapshot() {
  const state = getWindow()?.__operviaAnalytics;
  return !state ? "pending" : state.failed ? "blocked" : state.choice ? encodeConsent(state.choice) : "undecided";
}

export function subscribeConsent(listener: () => void) {
  window.addEventListener(consentEvent, listener);
  return () => window.removeEventListener(consentEvent, listener);
}

export function setPage(path: string, route: PageDefinition | undefined, origin: string) {
  const w = getWindow();
  const state = w?.__operviaAnalytics;
  if (!w || !state) return;
  if (!route) {
    setGooglePage(new URL("/", origin).href);
    state.page = null;
    state.seen.clear();
    return;
  }
  if (state.page?.path !== path) {
    state.page = { ...route, path, location: new URL(path, origin).href };
    setGooglePage(state.page.location);
    state.seen.clear();
  }
  pageView(w, state);
  notify();
}

function pageParameters(state: Runtime, page: Page) {
  return {
    ...eventFieldDefaults,
    ...readCampaign(state),
    product_name: page.product_name ?? null,
    tool_name: page.tool_name ?? null,
    tool_category: page.tool_category ?? null,
    page_type: page.page_type,
    page_path: page.path,
    page_location: page.location,
    page_referrer: "",
  };
}

function pageView(w: AnalyticsWindow, state: Runtime) {
  if (!state.started || state.failed || !state.choice?.analytics || !state.page || state.seen.has("page")) return;
  state.seen.add("page");
  dataLayer(w).push({ event: "opervia_page_view", ...pageParameters(state, state.page) });
}

export function trackEvent<E extends EventName>(event: E, input: EventPayloads[E], options?: { once?: boolean }) {
  const w = getWindow();
  refreshConsent();
  const state = w?.__operviaAnalytics;
  if (!w || !state?.started || state.failed || !state.choice || !state.page || !eventAllowed(event, state.choice)) return false;
  const fields = cleanEvent(event, input);
  if (!fields) return false;
  const key = `${event}:${fields.product_name ?? fields.tool_name ?? fields.solution_name ?? fields.showcase_name ?? ""}`;
  if (options?.once && state.seen.has(key)) return false;
  if (options?.once) state.seen.add(key);
  dataLayer(w).push({ event, ...pageParameters(state, state.page), ...fields });
  return true;
}
