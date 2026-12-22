import React, { useState } from "react";
const SIMS = [
  { id: "pay_ok", label: "Simulate Payment Success", msg: "Invoice marked Paid · Receipt queued (Sandbox)" },
  { id: "pay_fail", label: "Simulate Payment Failed", msg: "Status Past Due · Dunning Day 1 scheduled" },
  { id: "upgrade", label: "Simulate Plan Upgrade", msg: "Proration calculated · Upgraded to Pro Annual" },
  { id: "cancel", label: "Simulate Subscription Cancel", msg: "Cancel at period end scheduled" },
  { id: "wh_fail", label: "Simulate Webhook Failure", msg: "502 logged · Safe Replay Event ready" },
  { id: "usage", label: "Simulate Usage Event", msg: "+100 billable 200 OK API requests metered" },
];
export default function SandboxSimulatorPanel() {
  const [reqs, setReqs] = useState(10000);
  const [unitPrice, setUnitPrice] = useState(0.001);
  const [log, setLog] = useState([]);
  const est = (Number(reqs || 0) * Number(unitPrice || 0)).toFixed(2);
  const runSim = (s) => setLog((l) => [{ id: Date.now(), label: s.label, msg: s.msg, time: new Date().toLocaleTimeString() }, ...l.slice(0, 4)]);
  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.03] p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <h3 className="text-base font-semibold text-white">Billing Sandbox Simulator & Cost Calculator</h3>
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-500/15 border border-cyan-500/30 text-cyan-300">Test Mode Only</span>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-300">
          <label>Requests: <input type="number" value={reqs} onChange={(e) => setReqs(e.target.value)} className="w-24 px-2 py-1 rounded bg-black/40 border border-white/15 text-white" /></label>
          <label>$/req: <input type="number" step="0.0005" value={unitPrice} onChange={(e) => setUnitPrice(e.target.value)} className="w-20 px-2 py-1 rounded bg-black/40 border border-white/15 text-white" /></label>
          <span className="px-2.5 py-1 rounded bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 font-semibold">Est: ${est}</span>
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        {SIMS.map((s) => (
          <button key={s.id} onClick={() => runSim(s)} className="px-3 py-1.5 rounded-lg text-xs border border-white/15 bg-white/5 hover:bg-white/10 text-slate-200">{s.label}</button>
        ))}
      </div>
      {log.length > 0 && (
        <div className="space-y-1">
          {log.map((item) => (
            <div key={item.id} className="text-[11px] px-3 py-1.5 rounded bg-black/30 border border-white/5 flex justify-between gap-2">
              <span className="text-emerald-300 font-medium">{item.label} → <span className="text-slate-300 font-normal">{item.msg}</span></span>
              <span className="text-slate-500">{item.time}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
