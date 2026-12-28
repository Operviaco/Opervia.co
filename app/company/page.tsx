import { Philosophy } from "../../components/corporate/products";
import { Closing, PageIntro } from "../../components/corporate/ui";
import { pageMetadata } from "../../lib/seo";

export const metadata = pageMetadata({title:"Company",description:"Learn about Opervia’s focus on clear, financially accurate and accessible business operations software.",path:"/company"});

export default function Company() {
  return <main id="main" className="co-main" tabIndex={-1}>
    <PageIntro eyebrow="About Opervia" title="Practical software for everyday business." description="Opervia builds practical software designed to simplify everyday business operations. Our focus is on clarity, financial accuracy and accessible tools that help businesses make better decisions." />
    <Philosophy /><Closing />
  </main>;
}
