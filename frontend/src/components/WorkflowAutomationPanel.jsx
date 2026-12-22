import React, { useState } from "react";
const DEFAULT_STEPS = [
  { id: "email", label: "Automatic Email Receipt / Warning", enabled: true },
  { id: "retry", label: "Schedule Retry Payment (Day 1 → 3 → 7)", enabled: true },
  { id: "slack", label: "Slack / SMS Escalation", enabled: false },
  { id: "admin", label: "Admin Dashboard Alert", enabled: true },
];
export default function WorkflowAutomationPanel() {
  const [trigger, setTrigger] = useState("payment.failed");
  const [steps, setSteps] = useState(DEFAULT_STEPS);
  const [runLog, setRunLog] = useState(null);
  const toggle = (id) => setSteps((s) => s.map((x) => (x.id === id ? { ...x, enabled: !x.enabled } : x)));
  const simulate = () => {
    const executed = steps.filter((s) => s.enabled).map((s) => s.label);
    setRunLog({ trigger, time: new Date().toLocaleTimeString(), executed });
  };
  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.03] p-5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-base font-semibold text-white">Workflow Automation Builder</h3>
        <div className="flex items-center gap-2">
          <select value={trigger} onChange={(e) => setTrigger(e.target.value)} className="px-2 py-1 rounded bg-black/40 border border-white/15 text-xs text-white">
            <option value="payment.failed">Trigger: Payment Failed</option>
            <option value="subscription.expiring">Trigger: Subscription Expiring</option>
            <option value="quota.exceeded">Trigger: Quota Exceeded (402)</option>
          </select>
          <button onClick={simulate} className="px-3 py-1 rounded-lg text-xs font-medium bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/40 text-emerald-200">Run Simulation</button>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {steps.map((s, idx) => (
          <React.Fragment key={s.id}>
            <button onClick={() => toggle(s.id)} className={`px-3 py-1.5 rounded-lg text-xs border transition ${s.enabled ? "border-cyan-500/40 bg-cyan-500/15 text-cyan-200" : "border-white/10 bg-black/20 text-slate-500 line-through"}`}>
              {s.label}
            </button>
            {idx < steps.length - 1 && <span className="text-slate-500 text-xs">→</span>}
          </React.Fragment>
        ))}
      </div>
      {runLog && (
        <div className="text-[11px] px-3 py-2 rounded-lg bg-emerald-500/10 border border-emerald-500/25 text-emerald-200">
          Simulated <strong>{runLog.trigger}</strong> at {runLog.time}: {runLog.executed.join(" → ")}
        </div>
      )}
    </div>
  );
}
