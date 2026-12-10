const taglineLines = ["Better software.", "Simpler business."] as const;

export const site = {
  name: "Opervia",
  url: "https://opervia.co",
  email: "arda@opervia.co",
  category: "Independent Business Software",
  tagline: taglineLines.join(" "),
  taglineLines,
  description:
    "We design and develop practical, scalable software solutions that streamline operations, simplify workflows, and drive business efficiency.",
} as const;

export const navigation = [
  { label: "Solutions", href: "#solutions" },
  { label: "Products", href: "#products" },
  { label: "Our Approach", href: "#approach" },
  { label: "About", href: "#about" },
  { label: "Contact", href: "#contact" },
] as const;

export const emailLink = `mailto:${site.email}`;
