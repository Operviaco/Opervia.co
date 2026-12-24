import type { Metadata } from "next";
import { headers } from "next/headers";
import { isLocale } from "../lib/trade/routes";
import { GeistSans } from "geist/font/sans";
import { Analytics } from "../analytics/components";
import { analyticsConfig } from "../analytics/config";
import { SiteHeader } from "../components/site-header";
import { SiteFooter } from "../components/site-footer";
import { StructuredData } from "../components/structured-data";
import { analyticsPages } from "../lib/site-analytics";
import { organization } from "../lib/seo";
import { navigation, site } from "../lib/site";
import "./globals.css";
import "../analytics/analytics.css";

export const metadata: Metadata = {
  title: site.name,
  metadataBase: new URL(site.url),
  icons: { icon: { url: "/icon.svg", type: "image/svg+xml", sizes: "any" } },
  verification: { google: process.env.GOOGLE_SITE_VERIFICATION || undefined },
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const current = (await headers()).get("x-opervia-trade-locale") ?? "";
  const locale = isLocale(current) ? current : undefined;
  const { id, campaigns, advertisingTags } = analyticsConfig();
  return (
    <html lang={locale ?? "en-US"} className={GeistSans.variable}>
      <body id="top">
        {id && <>
          <noscript>
            <iframe src="/analytics/gtm-fallback" title="Google Tag Manager" width="0" height="0"
              className="op-gtm-fallback" aria-hidden="true" tabIndex={-1} />
          </noscript>
          <Analytics id={id} campaigns={campaigns} advertisingTags={advertisingTags} origin={site.url} pages={analyticsPages} locale={locale} />
        </>}
        {!locale && <><StructuredData data={organization} /><SiteHeader navigation={navigation} /></>}
        {children}
        {!locale && <SiteFooter />}
      </body>
    </html>
  );
}
