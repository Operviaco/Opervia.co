import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { site } from "../lib/site";
import "./globals.css";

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
  return (
    <html lang="en-US" className={GeistSans.variable}>
      <body>{children}</body>
    </html>
  );
}
