import Link from "next/link";
import { CookieSettings, TrackedLink } from "../analytics/components";
import { emailLink, navigation, site } from "../lib/site";
import { Wordmark } from "./wordmark";

export function SiteFooter() {
  return <footer className="footer">
    <div className="shell">
      <div className="footer-main">
        <Wordmark />
        <nav aria-label="Footer">
          {navigation.map(({ label, href }) => <Link href={href} key={href}>{label}</Link>)}
          <Link href="/contact">Contact</Link>
        </nav>
        <TrackedLink href={emailLink} analyticsEvent="contact_click" parameters={{ cta_location: "footer" }}>{site.email}</TrackedLink>
      </div>
      <div className="footer-copyright">
        <p>© {new Date().getUTCFullYear()} {site.name}</p>
        <nav aria-label="Legal"><Link href="/privacy">Privacy and cookies</Link><Link href="/terms">Terms</Link><CookieSettings /></nav>
      </div>
    </div>
  </footer>;
}
