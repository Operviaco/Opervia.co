import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";

export function ButtonLink({ href, children, variant = "primary", arrow = true }: {
  href: string; children: ReactNode; variant?: "primary" | "secondary" | "light"; arrow?: boolean;
}) {
  const className = `co-button co-button--${variant}`;
  const content = <>{children}{arrow && <ArrowRight size={16} aria-hidden="true" />}</>;
  return href.startsWith("/") || href.startsWith("#") ? <Link href={href} className={className}>{content}</Link>
    : <a href={href} className={className}>{content}</a>;
}

export function Section({ children, tone = "primary", id, className = "" }: {
  children: ReactNode; tone?: "primary" | "secondary" | "surface"; id?: string; className?: string;
}) {
  return <section id={id} className={`co-section co-tone--${tone} ${className}`}><div className="co-shell">{children}</div></section>;
}

export function PageIntro({ eyebrow, title, description, children }: {
  eyebrow?: string; title: string; description: string; children?: ReactNode;
}) {
  return <Section tone="secondary" className="co-page-intro">
    {eyebrow && <p className="co-eyebrow">{eyebrow}</p>}
    <h1>{title}</h1><p className="co-lede">{description}</p>
    {children && <div className="co-actions">{children}</div>}
  </Section>;
}

export function TextLink({ href, children }: { href: string; children: ReactNode }) {
  return <Link href={href} className="co-link">{children}<ArrowRight size={16} aria-hidden="true" /></Link>;
}

export function Closing({ title = "Let’s build better business operations.", description = "Discover our products or get in touch with us." }: {
  title?: string; description?: string;
}) {
  return <Section tone="secondary" className="co-closing" id="contact"><div className="co-closing-inner">
    <div><h2>{title}</h2><p>{description}</p></div><ButtonLink href="/contact">Contact Opervia</ButtonLink>
  </div></Section>;
}
