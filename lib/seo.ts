import type { Metadata } from "next";
import { site } from "./site";

type PageInfo = { title: string; description: string; path: string; image?: string };

export function pageMetadata({ title, description, path, image }: PageInfo): Metadata {
  const label = `${title} | ${site.name}`;
  const images = [image ?? "/opengraph-image"];
  return {
    title: label,
    description,
    alternates: { canonical: path },
    openGraph: { title: label, description, url: path, siteName: site.name, locale: "en_US", type: "website", images },
    twitter: { card: "summary_large_image", title: label, description, images },
  };
}

export const organization = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": `${site.url}/#organization`,
  name: site.name,
  url: site.url,
  email: site.email,
  logo: `${site.url}/icon.svg`,
  description: site.description,
};
