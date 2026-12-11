import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export function ProjectInquiryCTA() {
  return <section className="inquiry-section" id="contact" aria-labelledby="inquiry-title">
    <div className="shell inquiry-inner">
      <div>
        <h2 id="inquiry-title">Every business has a process that could work better.</h2>
        <p>Tell us how your business operates. Let&apos;s explore how the right software could make it simpler.</p>
      </div>
      <Link className="button button-light" href="/contact">
        Discuss Your Project <ArrowUpRight size={17} aria-hidden="true" />
      </Link>
    </div>
  </section>;
}
