const taglineLines = ["Better operations.", "Smarter business."] as const;

export const site = {
  name: "Opervia",
  url: "https://opervia.co",
  email: "arda@opervia.co",
  category: "Business Operations Software",
  tagline: taglineLines.join(" "),
  taglineLines,
  description:
    "Practical software that helps businesses simplify operations, understand costs and make better financial decisions.",
} as const;

export const navigation = [
  { label: "Solutions", href: "/solutions" },
  { label: "Products", href: "/products" },
  { label: "Live Demos", href: "/showcase" },
  { label: "Free Tools", href: "/tools" },
  { label: "Resources", href: "/resources" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

export const emailLink = `mailto:${site.email}`;
