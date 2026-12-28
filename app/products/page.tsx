import { Products } from "../../components/corporate/products";
import { PageIntro } from "../../components/corporate/ui";
import { pageMetadata } from "../../lib/seo";

export const metadata = pageMetadata({title:"Products",description:"Explore Opervia Audit and Opervia Quote, practical software for purchasing, quoting, and business operations.",path:"/products"});

export default function ProductsPage() {
  return <main id="main" className="co-main" tabIndex={-1}>
    <PageIntro title="Business operations products" description="Software for the work that goes into understanding supplier costs and preparing professional quotes." />
    <Products />
  </main>;
}
