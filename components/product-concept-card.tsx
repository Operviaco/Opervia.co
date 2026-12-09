import { Check, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

type ProductConceptCardProps = {
  name: string;
  status: string;
  description: string;
  capabilities: readonly string[];
  icon: LucideIcon;
  children: ReactNode;
};

export function ProductConceptCard({
  name,
  status,
  description,
  capabilities,
  icon: Icon,
  children,
}: ProductConceptCardProps) {
  return (
    <article className="product-card">
      <div className="product-copy">
        <div className="product-meta">
          <div className="icon-tile"><Icon size={23} aria-hidden="true" /></div>
          <span>{status}</span>
        </div>
        <h3>{name}</h3>
        <p>{description}</p>
        <ul>
          {capabilities.map((capability) => (
            <li key={capability}><Check size={15} aria-hidden="true" />{capability}</li>
          ))}
        </ul>
      </div>
      <div className="product-preview">{children}</div>
    </article>
  );
}
