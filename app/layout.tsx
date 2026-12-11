import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { site } from "../lib/site";
import { Analytics } from "../analytics/components";
import { analyticsConfig } from "../analytics/config";
import type { AnalyticsPages } from "../analytics/contract";
import "./globals.css";
import "../analytics/analytics.css";

const pages: AnalyticsPages = { "/": { page_type: "corporate" }, "/privacy": { page_type: "privacy" } };

const title = `${site.name} | ${site.category}`;

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title,
  description: site.description,
  alternates: { canonical: "/" },
  icons: { icon: { url: "/icon.svg", type: "image/svg+xml", sizes: "any" } },
  openGraph: {
    title,
    description: site.description,
    url: "/",
    siteName: site.name,
    locale: "en_US",
    type: "website",
  },
  twitter: { card: "summary_large_image", title, description: site.description },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const { id, campaigns, advertisingTags } = analyticsConfig();
  return (
    <html lang="en-US" className={GeistSans.variable}>
      <body>
        {id && <>
          <noscript>
            <iframe src="/analytics/gtm-fallback" title="Google Tag Manager" width="0" height="0"
              className="op-gtm-fallback" aria-hidden="true" tabIndex={-1} />
          </noscript>
          <Analytics id={id} campaigns={campaigns} advertisingTags={advertisingTags} origin={site.url} pages={pages} />
        </>}
        {children}
      </body>
    </html>
  );
}
