import React from "react";
const INSIGHTS = [
  "Your usage increased by 18% vs last billing cycle.",
  "Estimated monthly bill is $450 (base + metered overage).",
  "Project Alpha consumes 65% of total billable API usage.",
  "Subscription renewal for Alpha Corp is approaching in 5 days.",
];
const METHODS = [
  { method: "GET", count: 58400, pct: 62, cls: "bg-cyan-400" },
  { method: "POST", count: 24100, pct: 26, cls: "bg-emerald-400" },
  { method: "PATCH", count: 7800, pct: 8, cls: "bg-amber-400" },
  { method: "DELETE", count: 3700, pct: 4, cls: "bg-rose-400" },
];
export default function BillingIntelligencePanel() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div className="rounded-xl border border-white/10 bg-white/[0.03] p-5 space-y-2.5">
        <div className="flex items-center gap-2">
          <h3 className="text-base font-semibold text-white">Smart Billing Intelligence</h3>
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300">Demo Data</span>
        </div>
        {INSIGHTS.map((txt) => (
          <div key={txt} className="text-xs px-3 py-2 rounded-lg bg-black/25 border border-white/5 text-slate-200">{txt}</div>
        ))}
      </div>
      <div className="rounded-xl border border-white/10 bg-white/[0.03] p-5 space-y-3">
        <h3 className="text-base font-semibold text-white">Usage by API Method</h3>
        {METHODS.map((m) => (
          <div key={m.method} className="space-y-1 text-xs">
            <div className="flex justify-between"><span className="font-mono text-white">{m.method}</span><span className="text-slate-400">{m.count.toLocaleString()} ({m.pct}%)</span></div>
            <div className="h-2 rounded-full bg-white/10 overflow-hidden"><div className={`h-full rounded-full ${m.cls}`} style={{ width: `${m.pct}%` }} /></div>
          </div>
        ))}
      </div>
    </div>
  );
}
