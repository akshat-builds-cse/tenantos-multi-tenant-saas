import React, { useState } from "react";
export default function Phase3IntelligencePanel() {
  const [recovered, setRecovered] = useState(false);
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
      <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4 space-y-1">
        <p className="text-[11px] text-cyan-300 font-semibold">AI Revenue Insights</p>
        <p className="text-xs text-slate-200">MRR grew <strong>+19.0% MoM</strong> ($2,690 → $3,200) with <strong>106.1% NRR</strong>.</p>
      </div>
      <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4 space-y-1">
        <p className="text-[11px] text-emerald-300 font-semibold">Smart Recommendation</p>
        <p className="text-xs text-slate-200">Switch Pro Monthly → Annual to save <strong>$72/yr</strong> & avoid 80%+ API overages.</p>
      </div>
      <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4 space-y-1">
        <p className="text-[11px] text-rose-300 font-semibold">Payment Anomaly Flag</p>
        <p className="text-xs text-slate-200">1 unusual charge spike flagged (z-score &gt; 2.5σ) for manual review.</p>
      </div>
      <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4 space-y-2">
        <p className="text-[11px] text-amber-300 font-semibold">Auto Integration Recovery</p>
        <p className="text-xs text-slate-300">{recovered ? "Recovered on attempt 2/3 (200 OK)" : "Webhook 502 queued for auto-retry"}</p>
        <button onClick={() => setRecovered(true)} className="px-2.5 py-1 rounded text-[11px] border border-emerald-500/40 bg-emerald-500/15 text-emerald-200">{recovered ? "Healthy" : "Trigger Auto-Recovery"}</button>
      </div>
    </div>
  );
}
