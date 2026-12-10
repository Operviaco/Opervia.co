import { ArrowUpRight, Check, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

type ProductCardProps = {
  name: string;
  status: string;
  tagline: string;
  description: string;
  capabilities: readonly string[];
  icon: LucideIcon;
  demoUrl: string;
  children: ReactNode;
};

export function ProductCard({
  name,
  status,
  tagline,
  description,
  capabilities,
  icon: Icon,
  demoUrl,
  children,
}: ProductCardProps) {
  return (
    <article className="product-card">
      <div className="product-copy">
        <div className="product-meta">
          <div className="icon-tile"><Icon size={23} aria-hidden="true" /></div>
          <span>{status}</span>
        </div>
        <h3>{name}</h3>
        <p className="product-tagline">{tagline}</p>
        <p>{description}</p>
        <ul>
          {capabilities.map((capability) => (
            <li key={capability}><Check size={15} aria-hidden="true" />{capability}</li>
          ))}
        </ul>
        <div className="product-actions">
          <a className="button button-primary" href={demoUrl}>
            Try Free Demo <ArrowUpRight aria-hidden="true" size={16} />
          </a>
          <p>No account or credit card required.</p>
        </div>
      </div>
      <div className="product-preview">{children}</div>
    </article>
  );
}
