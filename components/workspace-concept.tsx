import {
  Check, Clock3, Files, LayoutGrid, ListChecks, PanelsTopLeft, Settings2, Workflow,
} from "lucide-react";
import { IllustrationCaption } from "./illustration-caption";

const workspaceItems = [
  { label: "Overview", icon: LayoutGrid },
  { label: "Workflows", icon: Workflow },
  { label: "Documents", icon: Files },
  { label: "Settings", icon: Settings2 },
];

const workflowItems = [
  { title: "Review quote request", category: "Estimation", status: "In review" },
  { title: "Approve vendor invoice", category: "Operations", status: "Complete" },
  { title: "Compile weekly report", category: "Reporting", status: "Queued" },
];

export function WorkspaceConcept() {
  return (
    <figure className="concept-board">
      <div className="workspace-window" aria-hidden="true">
        <div className="window-bar">
          <div className="window-dots"><i /><i /><i /></div>
          <span><PanelsTopLeft size={12} /> Opervia Workspace</span>
        </div>
        <div className="workspace">
          <div className="workspace-sidebar">
            <div className="workspace-brand"><span className="brand-symbol" /> <b>Opervia</b></div>
            <div className="workspace-nav">
              {workspaceItems.map(({ label, icon: Icon }, index) => (
                <div className={index === 0 ? "workspace-active" : undefined} key={label}>
                  <Icon size={13} /> <span>{label}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="workspace-content">
            <div className="workspace-heading">
              <div>
                <span className="workspace-kicker">WORKSPACE</span>
                <strong>Operations overview</strong>
              </div>
              <span className="sample-label">Sample data</span>
            </div>
            <div className="workspace-stats">
              <div className="workspace-stat">
                <span><ListChecks size={13} /> Active workflows</span>
                <strong>12</strong>
              </div>
              <div className="workspace-stat">
                <span><Clock3 size={13} /> Pending reviews</span>
                <strong>4</strong>
              </div>
            </div>
            <div className="workflow-panel">
              <strong>Recent activity</strong>
              {workflowItems.map(({ title, category, status }) => (
                <div className="workflow-row" key={title}>
                  <span className="workflow-icon">{status === "Complete" ? <Check size={11} /> : <Files size={11} />}</span>
                  <span className="workflow-name">{title}<small>{category}</small></span>
                  <span className="workflow-status" data-status={status}>{status}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      <IllustrationCaption />
    </figure>
  );
}
