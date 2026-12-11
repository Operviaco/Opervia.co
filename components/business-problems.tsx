import { ChartNoAxesColumn, ClipboardList, FileSpreadsheet, GitMerge, Layers3, ScanEye } from "lucide-react";

const problems = [
  { title: "Too many spreadsheets", text: "Bring shared records into one place while keeping useful import and export workflows.", icon: FileSpreadsheet },
  { title: "Repetitive administration", text: "Capture information once and reuse it in the forms, approvals, and documents that follow.", icon: ClipboardList },
  { title: "Disconnected systems", text: "Move information between tools without asking teams to reenter the same details.", icon: GitMerge },
  { title: "Limited operational visibility", text: "Give people a clear view of what is in progress, what is late, and who owns the next step.", icon: ScanEye },
  { title: "Manual reporting", text: "Turn regularly collected data into reports your team can review and use as work happens.", icon: ChartNoAxesColumn },
  { title: "Inefficient handoffs", text: "Make responsibilities, approvals, and exceptions visible across the entire process.", icon: Layers3 },
];

export function BusinessProblemSection() {
  return <section className="section" aria-labelledby="problems-title">
    <div className="shell">
      <div className="section-heading">
        <h2 id="problems-title">Business problems we solve</h2>
        <p>Daily work gets harder when information lives in too many places. We design software around the work itself.</p>
      </div>
      <ul className="problem-grid">
        {problems.map(({ title, text, icon: Icon }) => <li key={title}>
          <Icon size={20} aria-hidden="true" />
          <div><h3>{title}</h3><p>{text}</p></div>
        </li>)}
      </ul>
    </div>
  </section>;
}
