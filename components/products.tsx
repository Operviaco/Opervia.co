import Image from "next/image";
import { Calculator } from "lucide-react";
import { ProductCard } from "./product-card";

export function Products() {
  return (
    <section aria-labelledby="products-title" className="section" id="products" tabIndex={-1}>
      <div className="shell">
        <div className="section-heading">
          <p className="eyebrow">Products</p>
          <h2 id="products-title">Software you can try today.</h2>
        </div>
        <div className="product-grid grid gap-6">
          <ProductCard
            name="Opervia Quote"
            product="opervia_quote"
            status="Live Demo"
            tagline="Turn your spreadsheets into professional quotes."
            description="Try Opervia’s first public product demo with a sample project or your own spreadsheet."
            capabilities={[
              "Import and export Excel workbooks",
              "Estimate project costs",
              "Calculate and review profit margins",
              "Generate professional PDF quotations",
            ]}
            demoUrl="https://quote.opervia.co"
            icon={Calculator}
          >
            <figure className="product-visual">
              <Image
                className="product-screenshot"
                src="/products/opervia-quote-workspace.webp"
                width={1440}
                height={840}
                alt="Opervia Quote workspace showing a sample project, editable cost items, and a pricing and margin calculator."
                unoptimized
              />
              <figcaption>Opervia Quote demo with sample project data</figcaption>
            </figure>
          </ProductCard>
        </div>
      </div>
    </section>
  );
}
