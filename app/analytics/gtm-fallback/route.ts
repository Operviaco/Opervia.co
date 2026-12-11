import type { NextRequest } from "next/server";
import { analyticsConfig } from "../../../analytics/config";
import { consentCookie, parseConsent } from "../../../analytics/contract";
import { site } from "../../../lib/site";

export function GET(request: NextRequest) {
  const { id } = analyticsConfig();
  const consent = parseConsent(request.cookies.get(consentCookie)?.value);
  const headers = { "Cache-Control": "private, no-store", "Referrer-Policy": "no-referrer", "X-Robots-Tag": "noindex" };

  // The pixel cannot receive Consent Mode signals with JavaScript disabled.
  // Only honor a previously saved grant of every optional purpose.
  if (request.headers.get("host") !== new URL(site.url).host || !id || !consent?.analytics || !consent.ads || !consent.personalization) {
    return new Response(null, { status: 204, headers });
  }
  return new Response(null, {
    status: 302,
    headers: { ...headers, Location: `https://www.googletagmanager.com/ns.html?id=${encodeURIComponent(id)}` },
  });
}
