"use client";

import { useRef, useState } from "react";
import { Plus, RotateCcw, Trash2 } from "lucide-react";
import { trackEvent } from "../../analytics/runtime";
import { currencies, type Currency } from "../../lib/tools/calculations";
import { costCategories, evaluate, exampleDraft, fieldGroups, methods, type CostItem, type Draft, type Field } from "../../lib/tools/forms";
import { toolRegistry, type ToolSlug } from "../../lib/tools/ids";
import { Results } from "./results";

function AmountInput({ field, value, currency, error, onChange, accessibleLabel }: {
  field: Field; value: string; currency: Currency; error?: string; accessibleLabel?: string; onChange: (value: string) => void;
}) {
  const id = `tool-${field.name}`;
  const suffix = field.suffix === "currency" ? currency : field.suffix;
  return <div className="tool-field">
    <label htmlFor={id}>{field.label}{suffix && <span className="sr-only"> ({suffix === "%" ? "percent" : suffix})</span>}</label>
    <div className="tool-input">
      <input id={id} type="text" inputMode={field.whole ? "numeric" : "decimal"} maxLength={24}
        autoComplete="off" spellCheck={false} aria-label={accessibleLabel} value={value} aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined} onChange={(event) => onChange(event.target.value)} />
      {suffix && <span aria-hidden="true">{suffix}</span>}
    </div>
    {error && <p className="tool-error" id={`${id}-error`}>{error}</p>}
  </div>;
}

function CostRows({ items, currency, errors, onUpdate, onRemove, onAdd }: {
  items: CostItem[]; currency: Currency; errors: Record<string, string>; onUpdate: (id: number, changes: Partial<CostItem>) => void;
  onRemove: (id: number) => void; onAdd: () => void;
}) {
  return <fieldset className="tool-field-group">
    <legend>Direct cost items</legend>
    <div className="cost-rows">
      {items.map((item, index) => <div className="cost-row" key={item.id}>
        <label className="tool-field"><span>Item <span className="sr-only">{index + 1}</span></span>
          <input value={item.name} autoComplete="off" maxLength={80} onChange={(event) => onUpdate(item.id, { name: event.target.value })} />
        </label>
        <div className="tool-field"><label htmlFor={`cost-category-${item.id}`}>Category <span className="sr-only">for item {index + 1}</span></label>
          <select id={`cost-category-${item.id}`} value={item.category} onChange={(event) => onUpdate(item.id, { category: event.target.value as CostItem["category"] })}>
            {costCategories.map((category) => <option key={category}>{category}</option>)}
          </select>
        </div>
        <AmountInput field={{ name: `item-${item.id}`, label: "Amount", suffix: "currency" }} currency={currency} accessibleLabel={`Amount for item ${index + 1} (${currency})`} value={item.amount}
          error={errors[`item-${item.id}`]} onChange={(amount) => onUpdate(item.id, { amount })} />
        <button className="tool-remove" type="button" aria-label={`Remove cost item ${index + 1}`} onClick={() => onRemove(item.id)}>
          <Trash2 size={17} aria-hidden="true" />
        </button>
      </div>)}
    </div>
    {items.length === 0 && <p className="tool-note">There are no direct cost items. Add an item to build your estimate.</p>}
    <button className="button button-secondary add-cost" type="button" onClick={onAdd} disabled={items.length >= 50}>
      <Plus size={16} aria-hidden="true" />Add cost item
    </button>
    {items.length >= 50 && <p className="tool-note">This estimate supports up to 50 items.</p>}
  </fieldset>;
}

export function Calculator({ slug, title }: { slug: ToolSlug; title: string }) {
  const [currency, setCurrency] = useState<Currency>("USD");
  const [draft, setDraft] = useState<Draft>(() => exampleDraft(slug));
  const [resetCount, setResetCount] = useState(0);
  const edited = useRef(false);
  const nextId = useRef(6);
  const { result, errors } = evaluate(slug, draft, currency);
  const method = methods[slug];
  const isJob = slug === "job-cost-calculator";
  const context = { tool_name: slug, tool_category: toolRegistry[slug] } as const;
  const start = () => {
    edited.current = trackEvent("tool_started", context, { once: true }) || edited.current;
  };
  function update(change: (prev: Draft) => Draft) {
    setDraft(change);
    start();
  }
  function finish() {
    if (!result) return;
    trackEvent("tool_started", context, { once: true });
    trackEvent("tool_completed", context, { once: true });
  }
  function reset() {
    edited.current = false;
    setDraft(exampleDraft(slug));
    setCurrency("USD");
    setResetCount((prev) => prev + 1);
  }

  return <div className="tool-workspace">
    <section className="tool-panel tool-inputs" aria-labelledby="tool-inputs-title"
      onBlur={() => { if (edited.current) finish(); }}>
      <div className="tool-panel-heading">
        <h2 id="tool-inputs-title">Inputs</h2>
        <button className="tool-reset" type="button" onClick={reset}><RotateCcw aria-hidden="true" size={15} />Reset example</button>
      </div>
      <p className="sr-only" role="status">{resetCount > 0 ? `Example restored (${resetCount}).` : ""}</p>
      <div className="tool-settings">
        <div className="tool-field"><label htmlFor="tool-currency">Currency</label>
          <select id="tool-currency" value={currency} onChange={(event) => { setCurrency(event.target.value as Currency); start(); }}>
            {currencies.map((value) => <option key={value}>{value}</option>)}
          </select>
        </div>
        {method && <div className="tool-field"><label htmlFor="tool-method">{method.label}</label>
          <select id="tool-method" value={draft.method} onChange={(event) => {
            const value = event.target.value;
            update((prev) => ({ ...prev, method: value }));
          }}>
            {method.options.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </div>}
        {isJob && <div className="tool-field"><label htmlFor="tool-overhead-mode">Overhead method</label>
          <select id="tool-overhead-mode" value={draft.overheadMode} onChange={(event) => {
            const overheadMode = event.target.value as Draft["overheadMode"];
            update((prev) => ({ ...prev, overheadMode }));
          }}>
            <option value="percent">Percentage of direct costs</option><option value="fixed">Fixed amount</option>
          </select>
        </div>}
      </div>
      <p className="tool-note">Use one currency for all amounts. Currency selection changes display and rounding.</p>
      {isJob && <CostRows items={draft.items} currency={currency} errors={errors}
        onUpdate={(id, changes) => update((prev) => ({ ...prev, items: prev.items.map((item) => item.id === id ? { ...item, ...changes } : item) }))}
        onRemove={(id) => update((prev) => ({ ...prev, items: prev.items.filter((item) => item.id !== id) }))}
        onAdd={() => {
          const id = nextId.current++;
          update((prev) => ({ ...prev, items: [...prev.items, { id, name: "", category: "Other direct costs", amount: "0" }] }));
        }} />}
      {fieldGroups(slug, draft).map(({ title: group, fields }) =>
        <fieldset className="tool-field-group" key={group}><legend>{group}</legend>
          <div className="tool-fields">{fields.map((field) => <AmountInput key={field.name} field={field} currency={currency}
            value={draft.values[field.name] ?? ""} error={errors[field.name]}
            onChange={(value) => update((prev) => ({ ...prev, values: { ...prev.values, [field.name]: value } }))} />)}</div>
        </fieldset>)}
    </section>
    <Results key={resetCount} result={result} currency={currency} title={title} onComplete={finish} />
  </div>;
}
