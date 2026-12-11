import { resources, tools } from "./catalog";

const taglineLines = ["Better software.", "Simpler business."] as const;

export const site = {
  name: "Opervia",
  url: "https://opervia.co",
  email: "arda@opervia.co",
  category: "Independent Software Development Company",
  tagline: taglineLines.join(" "),
  taglineLines,
  description:
    "We design and develop practical software solutions that simplify operations, automate repetitive work, and help businesses work more efficiently.",
} as const;

export const navigation = [
  { label: "Solutions", href: "/solutions" },
  { label: "Products", href: "/products" },
  { label: "Showcase", href: "/showcase" },
  ...(tools.length ? [{ label: "Free Tools", href: "/tools" }] : []),
  ...(resources.length ? [{ label: "Resources", href: "/resources" }] : []),
  { label: "About", href: "/about" },
];

export const emailLink = `mailto:${site.email}`;
export const inquiryLink = `${emailLink}?subject=${encodeURIComponent("Opervia project inquiry")}&body=${encodeURIComponent(
  "Hello Opervia,\n\nI'd like to discuss a software project.\n\nName and company:\nIndustry:\nProcess or challenge:\nSoftware or tools in use:\nWhat a better result would look like:\nBudget (optional):\nTimeline (optional):\n",
)}`;
