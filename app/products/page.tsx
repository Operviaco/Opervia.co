import { PageLayout } from "../../components/page-layout";
import { ProductCard } from "../../components/product-card";
import { ProjectInquiryCTA } from "../../components/project-inquiry";
import { products } from "../../lib/catalog";
import { pageMetadata } from "../../lib/seo";

const info = {
  title: "Products",
  description: "Explore software developed by Opervia. Try the live Opervia Quote demo for project costs, margin calculations, and professional quotations.",
  path: "/products",
};

export const metadata = pageMetadata(info);

export default function ProductsPage() {
  return <PageLayout trail={[{ label: "Products", path: info.path }]} title={info.title} description={info.description}>
    <section className="section shell" aria-labelledby="products-title">
      <div className="section-heading"><h2 id="products-title">Software you can try today</h2></div>
      <div className="stack-cards">{products.map((product) => <ProductCard key={product.slug} product={product} />)}</div>
    </section>
    <ProjectInquiryCTA />
  </PageLayout>;
}
