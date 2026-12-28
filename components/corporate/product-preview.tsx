import { ArrowDownUp, Check, Command, FileText, ListFilter, ScanLine } from "lucide-react";

const rows = [
  ["INV-1042", "48 units", "$624.00", "Matched"],
  ["INV-1041", "24 units", "$410.40", "Review"],
  ["INV-1040", "36 units", "$540.00", "Matched"],
] as const;

export function AuditPreview() {
  return <figure className="co-preview">
    <div className="co-preview-ui" aria-hidden="true">
      <div className="co-preview-top"><span><Command size={14} /> Opervia Audit</span><span>Sample workspace</span></div>
      <div className="co-preview-main">
        <div className="co-preview-title"><span><ScanLine size={17} /> Invoice Intelligence</span><span><ListFilter size={13} /> All invoices</span></div>
        <div className="co-preview-metrics">
          <div><span>Invoices reviewed</span><strong>12</strong></div>
          <div><span>Matched</span><strong>9</strong></div>
          <div><span>Need review</span><strong>3</strong></div>
        </div>
        <div className="co-preview-table" role="presentation">
          <div className="co-preview-row co-preview-labels"><span>Invoice <ArrowDownUp size={10} /></span><span>Quantity</span><span>Cost</span><span>Status</span></div>
          {rows.map(([invoice, quantity, cost, status]) => <div className="co-preview-row" key={invoice}>
            <span><FileText size={13} />{invoice}</span><span>{quantity}</span><span>{cost}</span>
            <span className={status === "Matched" ? "co-preview-matched" : "co-preview-review"}>{status === "Matched" && <Check size={12} />}{status}</span>
          </div>)}
        </div>
      </div>
    </div>
    <figcaption>Illustrative product preview with sample data.</figcaption>
  </figure>;
}
