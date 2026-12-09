"use client";

import { ArrowUpRight, Menu, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { navigation } from "../lib/site";
import { Wordmark } from "./wordmark";

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 48rem)");
    function closeOnDesktop(event: MediaQueryListEvent) {
      if (event.matches) setOpen(false);
    }

    desktop.addEventListener("change", closeOnDesktop);
    return () => desktop.removeEventListener("change", closeOnDesktop);
  }, []);

  function focusSection(href: string) {
    setOpen(false);
    document.getElementById(href.slice(1))?.focus({ preventScroll: true });
  }

  return (
    <header
      className="site-header"
      onBlur={(event) => {
        if (open && !event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          setOpen(false);
          toggle.current?.focus();
        }
      }}
    >
      <a className="skip-link" href="#main">Skip to content</a>
      <div className="shell header-inner">
        <Wordmark onClick={() => setOpen(false)} />
        <button
          aria-controls="primary-navigation"
          aria-expanded={open}
          aria-label={open ? "Close menu" : "Open menu"}
          className="menu-toggle"
          onClick={() => setOpen(!open)}
          ref={toggle}
          type="button"
        >
          {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
        </button>
        <nav aria-label="Primary" className="primary-nav" data-open={open} id="primary-navigation">
          {navigation.map(({ label, href }) => (
            <a href={href} key={href} onClick={() => focusSection(href)}>{label}</a>
          ))}
          <a className="button button-primary mobile-cta" href="#contact" onClick={() => focusSection("#contact")}>
            Contact Us <ArrowUpRight aria-hidden="true" size={16} />
          </a>
        </nav>
        <a className="button button-primary header-cta" href="#contact">
          Contact Us <ArrowUpRight aria-hidden="true" size={16} />
        </a>
      </div>
    </header>
  );
}
