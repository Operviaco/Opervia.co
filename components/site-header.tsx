"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Wordmark } from "./wordmark";

export function SiteHeader({ navigation }: { navigation: readonly { label: string; href: string }[] }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 64rem)");
    function closeOnDesktop(event: MediaQueryListEvent) {
      if (event.matches) setOpen(false);
    }
    desktop.addEventListener("change", closeOnDesktop);
    return () => desktop.removeEventListener("change", closeOnDesktop);
  }, []);

  return (
    <header className="site-header" onKeyDown={(event) => {
      if (event.key === "Escape" && open) {
        setOpen(false);
        toggle.current?.focus();
      }
    }} onBlur={(event) => {
      if (open && !event.currentTarget.contains(event.relatedTarget)) setOpen(false);
    }}>
      <a className="skip-link" href="#main">Skip to content</a>
      <div className="shell header-inner">
        <Wordmark onClick={() => setOpen(false)} />
        <button aria-controls="primary-navigation" aria-expanded={open}
          aria-label={open ? "Close menu" : "Open menu"} className="menu-toggle"
          onClick={() => setOpen(!open)} ref={toggle} type="button">
          {open ? <X aria-hidden="true" size={21} /> : <Menu aria-hidden="true" size={21} />}
        </button>
        <nav aria-label="Primary" className="primary-nav" data-open={open} id="primary-navigation">
          {navigation.map(({ label, href }) => (
            <Link href={href} key={href} onClick={() => setOpen(false)}
              aria-current={pathname === href ? "page" : undefined}
              data-active={pathname === href || pathname.startsWith(href + "/")}>{label}</Link>
          ))}
          <Link className="button button-primary mobile-cta" href="/contact" onClick={() => setOpen(false)}>
            Discuss Your Project <ArrowUpRight aria-hidden="true" size={16} />
          </Link>
        </nav>
        <Link className="button button-primary header-cta" href="/contact">
          Discuss Your Project <ArrowUpRight aria-hidden="true" size={16} />
        </Link>
      </div>
    </header>
  );
}
