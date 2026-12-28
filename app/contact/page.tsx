import { ArrowUpRight, Mail } from "lucide-react";
import { TrackedLink } from "../../analytics/components";
import { ContactForm } from "../../components/contact-form";
import { PageIntro, Section } from "../../components/corporate/ui";
import { getContactConfig } from "../../lib/contact/config";
import { pageMetadata } from "../../lib/seo";
import { emailLink, site } from "../../lib/site";

export const metadata = pageMetadata({title:"Contact",description:"Get in touch with Opervia about our products and business software.",path:"/contact"});
export const dynamic = "force-dynamic";

export default function Contact() {
  const config = getContactConfig();
  return <main id="main" className="co-main" tabIndex={-1}>
    <PageIntro title="Contact Opervia" description="Get in touch with questions about our products or business software." />
    <Section><div className="co-form-layout">
      <div className="co-panel co-tone--surface">
        <Mail size={24} strokeWidth={1.6} aria-hidden="true" /><h2>Business inquiries</h2>
        <TrackedLink className="co-link" href={emailLink} analyticsEvent="contact_click" parameters={{cta_location:"contact_page"}}>{site.email}<ArrowUpRight size={16} aria-hidden="true" /></TrackedLink>
      </div>
      {config.mode === "live" && <ContactForm mode="live" siteKey={config.turnstileKey} />}
    </div></Section>
  </main>;
}
