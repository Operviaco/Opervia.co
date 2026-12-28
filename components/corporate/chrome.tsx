import Link from "next/link";
import { MobileNavigation } from "./mobile-navigation";
import { CookieSettings, TrackedLink } from "../../analytics/components";
import { emailLink, site } from "../../lib/site";
import { ButtonLink } from "./ui";

const links = [
  ["Products", "/products"], ["Pricing", "/pricing"], ["Company", "/company"], ["Contact", "/contact"],
] as const;

export function Brand() {
  return <Link href="/" className="co-brand" aria-label="Opervia home"><span className="co-brand-mark" aria-hidden="true"><i /><i /><i /></span>Opervia</Link>;
}

const primaryLinks = () => links.map(([label, href]) => <Link key={href} href={href}>{label}</Link>);

export function CorporateHeader() {
  return <>
    <a className="co-skip" href="#main">Skip to content</a>
    <header className="co-header"><div className="co-shell co-header-inner">
      <Brand />
      <nav className="co-desktop-nav" aria-label="Main navigation">{primaryLinks()}</nav>
      <div className="co-header-action"><ButtonLink href="/early-access">Request early access</ButtonLink></div>
      <MobileNavigation>{primaryLinks()}<ButtonLink href="/early-access">Request early access</ButtonLink></MobileNavigation>
    </div></header>
  </>;
}

const footerLinks = [
  ["Products", [["Opervia Audit","/audit"],["Opervia Quote","/products/opervia-quote"],["Pricing","/pricing"],["Free Tools","/tools"]]],
  ["Company", [["About Opervia","/company"],["Contact","/contact"],["Resources","/resources"]]],
  ["Legal", [["Privacy","/privacy"],["Terms","/terms"]]],
] as const;

export function CorporateFooter() {
  return <footer className="co-footer"><div className="co-shell">
    <div className="co-footer-main">
      <div><Brand /><p>Practical software for better business operations.</p>
        <TrackedLink href={emailLink} analyticsEvent="contact_click" parameters={{cta_location:"footer"}}>{site.email}</TrackedLink></div>
      <nav aria-label="Footer navigation">{footerLinks.map(([heading, items]) => <div key={heading}>
        <h2>{heading}</h2>{items.map(([label,href]) => <Link key={href} href={href}>{label}</Link>)}
      </div>)}</nav>
    </div>
    <div className="co-footer-meta"><span>© {new Date().getUTCFullYear()} Opervia</span><CookieSettings /></div>
  </div></footer>;
}
