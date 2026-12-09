import { Calculator } from "lucide-react";
import { ProductConceptCard } from "./product-concept-card";
import { QuotePreview } from "./quote-preview";

export function ProductConcepts() {
  return (
    <section aria-labelledby="concepts-title" className="section">
      <div className="shell">
        <div className="section-heading">
          <p className="eyebrow">Product Concepts</p>
          <h2 id="concepts-title">What&apos;s next at Opervia.</h2>
          <p>Each concept starts with a specific workflow and the decisions teams make along the way.</p>
        </div>
        <div className="product-grid grid gap-6">
          <ProductConceptCard
            name="Opervia Quote"
            status="Upcoming concept"
            description="An upcoming solution designed to simplify project estimation, improve cost visibility, protect profit margins, and create professional quotations."
            capabilities={["Estimate job costs", "Review profit margins", "Create professional quotations"]}
            icon={Calculator}
          >
            <QuotePreview />
          </ProductConceptCard>
        </div>
      </div>
    </section>
  );
}
