import React, { useState } from "react";
export default function AdvancedBillingTools() {
  const [daysUsed, setDaysUsed] = useState(15);
  const [credit, setCredit] = useState(35);
  const [buyerState, setBuyerState] = useState("KA");
  const [refundId, setRefundId] = useState("INV-2026-104");
  const [refundMsg, setRefundMsg] = useState("");
  const daysLeft = Math.max(0, 30 - Number(daysUsed || 0));
  const netUpgrade = Math.round(((90 - 30) * (daysLeft / 30)) * 100) / 100;
  const tax = Math.round(netUpgrade * 0.18 * 100) / 100;
  const payable = Math.max(0, Math.round((netUpgrade + tax - Number(credit || 0)) * 100) / 100);
  const intra = buyerState === "KA";
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4 space-y-2">
        <h4 className="text-sm font-semibold text-white">Proration & Credit</h4>
        <label className="block text-[11px] text-slate-400">Days Used (of 30): <input type="number" min="0" max="30" value={daysUsed} onChange={(e) => setDaysUsed(e.target.value)} className="w-16 ml-1 px-1.5 py-0.5 rounded bg-black/40 border border-white/15 text-white" /></label>
        <label className="block text-[11px] text-slate-400">Wallet Credit ($): <input type="number" min="0" value={credit} onChange={(e) => setCredit(e.target.value)} className="w-16 ml-1 px-1.5 py-0.5 rounded bg-black/40 border border-white/15 text-white" /></label>
        <p className="text-xs text-emerald-300 pt-1">Upgrade diff: ${netUpgrade} · Net payable: ${payable}</p>
      </div>
      <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4 space-y-2">
        <h4 className="text-sm font-semibold text-white">GST & Dunning Retry</h4>
        <select value={buyerState} onChange={(e) => setBuyerState(e.target.value)} className="w-full px-2 py-1 rounded bg-black/40 border border-white/15 text-xs text-white">
          <option value="KA">Intra-State (KA → KA): CGST 9% + SGST 9%</option>
          <option value="MH">Inter-State (KA → MH): IGST 18%</option>
        </select>
        <p className="text-xs text-cyan-300">{intra ? `CGST $${(tax / 2).toFixed(2)} + SGST $${(tax / 2).toFixed(2)}` : `IGST $${tax.toFixed(2)}`}</p>
        <p className="text-[11px] text-slate-400">Dunning Retry Policy: Day 1 → Day 3 → Day 7 → Pause</p>
      </div>
      <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4 space-y-2">
        <h4 className="text-sm font-semibold text-white">Refund Request</h4>
        <input value={refundId} onChange={(e) => setRefundId(e.target.value)} className="w-full px-2 py-1 rounded bg-black/40 border border-white/15 text-xs text-white font-mono" />
        <button onClick={() => setRefundMsg(`Refund requested for ${refundId} (status: requested)`)} className="w-full py-1.5 rounded-lg text-xs font-medium bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-200">Request Refund</button>
        {refundMsg && <p className="text-[11px] text-emerald-300">{refundMsg}</p>}
      </div>
    </div>
  );
}
