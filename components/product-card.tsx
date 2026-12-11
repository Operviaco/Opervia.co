import Link from "next/link";
import { ArrowRight, ArrowUpRight, Check } from "lucide-react";
import { ProductImpression, TrackedLink } from "../analytics/components";
import { productPath, type Product } from "../lib/catalog";
import { ProductScreenshot } from "./product-screenshot";

export function DemoLink({ product, className, location = "products" }: {
  product: Product; className: string; location?: "products" | "showcase";
}) {
  if (!product.demoUrl) return null;
  return <TrackedLink className={className} href={product.demoUrl} analyticsEvent="demo_click"
    parameters={{ product_name: product.analyticsName, cta_location: location }}>
    Try Live Demo <ArrowUpRight size={16} aria-hidden="true" />
  </TrackedLink>;
}

export function ProductCard({ product }: { product: Product }) {
  return <ProductImpression product={product.analyticsName}>
    <div className="product-copy">
      <p className="status"><span aria-hidden="true" />{product.status}</p>
      <h3>{product.title}</h3>
      <p className="product-tagline">{product.tagline}</p>
      <p>{product.description}</p>
      <ul className="feature-list">
        {product.features.map((feature) => <li key={feature}><Check size={15} aria-hidden="true" />{feature}</li>)}
      </ul>
      <div className="actions">
        <Link className="button button-secondary" href={productPath(product.slug)}>View Product <ArrowRight size={16} aria-hidden="true" /></Link>
        <DemoLink className="button button-primary" product={product} />
      </div>
      {product.accessNote && <p className="small-copy">{product.accessNote}</p>}
    </div>
    <ProductScreenshot shot={product.screenshot} />
  </ProductImpression>;
}
