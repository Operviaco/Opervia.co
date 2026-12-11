import { ArrowUpRight, Check, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { ProductImpression, TrackedLink } from "../analytics/components";
import type { ProductName } from "../analytics/contract";

type ProductCardProps = {
  name: string;
  product: ProductName;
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
  product,
  status,
  tagline,
  description,
  capabilities,
  icon: Icon,
  demoUrl,
  children,
}: ProductCardProps) {
  return (
    <ProductImpression product={product}>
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
          <TrackedLink className="button button-primary" href={demoUrl} analyticsEvent="demo_click" parameters={{ product_name: product, cta_location: "products" }}>
            Try Free Demo <ArrowUpRight aria-hidden="true" size={16} />
          </TrackedLink>
          <p>No account or credit card required.</p>
        </div>
      </div>
      <div className="product-preview">{children}</div>
    </ProductImpression>
  );
}
