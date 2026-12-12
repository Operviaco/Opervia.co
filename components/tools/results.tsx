"use client";

import { useState } from "react";
import { Copy, Download } from "lucide-react";
import { decimal, formatMoney, type Amount, type Currency } from "../../lib/tools/calculations";
import { displayMetric, toCsv, type ToolResult } from "../../lib/tools/forms";

const chartColors = ["#4053ac", "#357984", "#8760a2", "#98734c", "#758873", "#6d758e", "#345980", "#9a6d78"];

function CostBreakdown({ entries, currency }: { entries: NonNullable<ToolResult["breakdown"]>; currency: Currency }) {
  const total = entries.reduce((sum, entry) => sum.plus(entry.value), decimal(0));
  return <div className="tool-chart">
    <h3>Cost breakdown</h3>
    {total.gt(0) && <div className="cost-bar" aria-hidden="true">
      {entries.map(({ label, value }, index) => value.gt(0) && <span key={label} style={{
        flexGrow: value.div(total).toNumber(), backgroundColor: chartColors[index % chartColors.length],
      }} />)}
    </div>}
    <dl className="chart-legend">{entries.map(({ label, value }, index) => <div key={label}>
      <dt><span aria-hidden="true" style={{ backgroundColor: chartColors[index % chartColors.length] }} />{label}</dt>
      <dd>{formatMoney(value, currency)}</dd>
    </div>)}</dl>
  </div>;
}

function Projection({ values, currency }: { values: Amount[]; currency: Currency }) {
  const [month, setMonth] = useState(12);
  const top = values.reduce((max, value) => value.gt(max) ? value : max, decimal(0));
  const bottom = values.reduce((min, value) => value.lt(min) ? value : min, decimal(0));
  const range = top.minus(bottom);
  const baseline = range.isZero() ? 50 : top.div(range).times(100).toNumber();
  const units = (amount: Amount) => range.isZero() ? 0 : amount.abs().div(range).times(100).toNumber();
  return <div className="tool-chart">
    <div className="projection-heading"><h3>36-month cumulative benefit</h3>
      <p><span>Month {month}</span> <strong>{formatMoney(values[month], currency)}</strong></p>
    </div>
    <div className="projection-plot" aria-hidden="true">
      <span className="projection-zero" style={{ top: `${baseline}%` }} />
      {values.map((value, index) => <div className="projection-column" data-selected={month === index} key={index}>
        <span data-loss={value.lt(0)} style={{
          top: `${value.lt(0) ? baseline : baseline - units(value)}%`,
          height: `${units(value)}%`,
        }} />
      </div>)}
    </div>
    <div className="projection-axis" aria-hidden="true"><span>Start</span><span>12 months</span><span>24 months</span><span>36 months</span></div>
    <label className="projection-control"><span>Explore month</span>
      <input type="range" min="0" max="36" value={month}
        aria-valuetext={`Month ${month}: ${formatMoney(values[month], currency)} cumulative benefit`}
        onChange={(event) => setMonth(Number(event.target.value))} />
    </label>
  </div>;
}

export function Results({ result, currency, title, onComplete }: {
  result: ToolResult | null; currency: Currency; title: string; onComplete: () => void;
}) {
  const [notice, setNotice] = useState("");
  const [manual, setManual] = useState(false);
  const items = result ? [result.primary, ...result.metrics] : [];
  const text = [title, `Currency: ${currency}`, ...items.map((item) => `${item.label}: ${displayMetric(item, currency)}`)].join("\n");

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setManual(false);
      setNotice("Results copied.");
      onComplete();
    } catch {
      setManual(true);
      setNotice("Select and copy the results below.");
    }
  }
  function download() {
    if (!result?.csv) return;
    const url = URL.createObjectURL(new Blob([toCsv(result.csv)], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "opervia-job-cost.csv";
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setNotice("Cost breakdown downloaded.");
    onComplete();
  }

  return <section className="tool-panel tool-results" aria-labelledby="tool-results-title">
    <div className="tool-panel-heading"><h2 id="tool-results-title">Results</h2><span>{currency}</span></div>
    <div className="tool-key-result" aria-live="polite" aria-atomic="true">
      {result ? <><span>{result.primary.label}</span><strong>{displayMetric(result.primary, currency)}</strong></>
        : <p>Check the highlighted fields to recalculate.</p>}
    </div>
    {result && <>
      <dl className="tool-metrics">{result.metrics.map((item) =>
        <div key={item.label}><dt>{item.label}</dt><dd>{displayMetric(item, currency)}</dd></div>)}</dl>
      {result.warnings?.map((warning) => <p className="tool-note" key={warning}>{warning}</p>)}
      {result.projection && <Projection values={result.projection} currency={currency} />}
      {result.breakdown && (result.costChart
        ? <CostBreakdown entries={result.breakdown} currency={currency} />
        : <div className="tool-chart"><h3>Pricing breakdown</h3><dl className="chart-legend">
          {result.breakdown.map(({ label, value }) => <div key={label}><dt>{label}</dt><dd>{formatMoney(value, currency)}</dd></div>)}
        </dl></div>)}
    </>}
    <div className="tool-result-actions">
      <button type="button" className="button button-secondary" disabled={!result} onClick={copy}>
        <Copy size={15} aria-hidden="true" />Copy results
      </button>
      {result?.csv && <button type="button" className="button button-secondary" onClick={download}>
        <Download size={15} aria-hidden="true" />Download CSV
      </button>}
    </div>
    <p className="tool-copy-status" role="status">{notice}</p>
    {manual && result && <label className="tool-field"><span>Results to copy</span><textarea readOnly value={text} onFocus={(event) => event.currentTarget.select()} /></label>}
  </section>;
}
