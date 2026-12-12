import type { ReactNode } from "react";
import { Breadcrumbs, type BreadcrumbItem } from "./breadcrumbs";

export function PageLayout({ trail, title, description, children, actions, className }: {
  trail: readonly BreadcrumbItem[];
  title: string;
  description?: string;
  className?: string;
  children: ReactNode;
  actions?: ReactNode;
}) {
  return <main id="main" tabIndex={-1} className={className}>
    <header className="page-hero">
      <div className="shell">
        <Breadcrumbs items={trail} />
        <div className="page-hero-copy">
          <h1>{title}</h1>
          {description && <p>{description}</p>}
          {actions && <div className="actions">{actions}</div>}
        </div>
      </div>
    </header>
    {children}
  </main>;
}
