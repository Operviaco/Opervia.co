import { FileText } from "lucide-react";
import { IllustrationCaption } from "./illustration-caption";

const estimate = [
  { label: "Materials", value: "$1,240.00" },
  { label: "Labor", value: "$960.00" },
  { label: "Overhead", value: "$300.00" },
];

export function QuotePreview() {
  return (
    <figure className="quote-visual">
      <div className="quote-sheet" aria-hidden="true">
        <div className="quote-header">
          <span className="quote-icon"><FileText size={18} /></span>
          <div><strong>Project estimate</strong><small>Sample quote</small></div>
        </div>
        <div className="quote-rows">
          {estimate.map(({ label, value }) => (
            <div key={label}><span>{label}</span><strong>{value}</strong></div>
          ))}
        </div>
        <div className="quote-total"><span>Estimated cost</span><strong>$2,500.00</strong></div>
      </div>
      <IllustrationCaption />
    </figure>
  );
}
