"use client";

import { useRef, type ReactNode } from "react";
import { Menu, X } from "lucide-react";

export function MobileNavigation({ children }: { children: ReactNode }) {
  const menu = useRef<HTMLDetailsElement>(null);
  return <details className="co-mobile-nav" ref={menu} onKeyDown={(event) => {
    if (event.key !== "Escape" || !menu.current?.open) return;
    menu.current.open = false;
    menu.current.querySelector("summary")?.focus();
  }}>
    <summary aria-label="Menu"><Menu size={22} aria-hidden="true" /><X size={22} aria-hidden="true" /></summary>
    <nav aria-label="Mobile navigation" onClick={(event) => {
      if (event.target instanceof Element && event.target.closest("a") && menu.current) menu.current.open = false;
    }}>{children}</nav>
  </details>;
}
