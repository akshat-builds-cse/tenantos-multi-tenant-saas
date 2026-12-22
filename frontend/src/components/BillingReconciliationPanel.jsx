import React, { useState } from "react";
const ROWS = [
  { id: "REC-2026-12A", tenant: "Alpha Corp", period: "2026-12", localAmt: 500, stripeAmt: 500, currency: "₹" },
  { id: "REC-2026-12B", tenant: "Nova Labs", period: "2026-12", localAmt: 500, stripeAmt: 550, currency: "₹" },
  { id: "REC-2026-12C", tenant: "Vertex AI", period: "2026-12", localAmt: 1200, stripeAmt: 1200, currency: "₹" },
];
export default function BillingReconciliationPanel() {
  const [rows, setRows] = useState(ROWS);
  const reconcile = (id) => setRows((r) => r.map((x) => (x.id === id ? { ...x, stripeAmt: x.localAmt } : x)));
  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.03] p-5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <h3 className="text-base font-semibold text-white">Billing Reconciliation (TenantOS vs Stripe)</h3>
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300">Demo Data</span>
        </div>
        <span className="text-[11px] text-slate-400">Auto-detects usage/invoice drift</span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-xs text-left min-w-[520px]">
          <thead className="text-slate-400 border-b border-white/10">
            <tr><th className="py-2">ID</th><th>Tenant</th><th>Period</th><th>TenantOS</th><th>Stripe</th><th>Status</th><th className="text-right">Action</th></tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {rows.map((r) => {
              const ok = r.localAmt === r.stripeAmt;
              return (
                <tr key={r.id}>
                  <td className="py-2 font-mono text-slate-300">{r.id}</td>
                  <td className="text-white">{r.tenant}</td>
                  <td className="text-slate-400">{r.period}</td>
                  <td>{r.currency}{r.localAmt}</td>
                  <td>{r.currency}{r.stripeAmt}</td>
                  <td><span className={`px-2 py-0.5 rounded-full text-[10px] border ${ok ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/30" : "bg-rose-500/15 text-rose-300 border-rose-500/30"}`}>{ok ? "Matched" : `Mismatch (${r.currency}${Math.abs(r.stripeAmt - r.localAmt)})`}</span></td>
                  <td className="text-right">{!ok && <button onClick={() => reconcile(r.id)} className="text-cyan-300 hover:underline">Sync Fix</button>}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
