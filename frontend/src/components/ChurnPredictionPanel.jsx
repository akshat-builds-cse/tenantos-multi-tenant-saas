import React, { useState } from "react";
const INITIAL = [
  { name: "Orbit Tech", score: 82, risk: "HIGH", reason: "2 failed payments, usage down 45%", offer: "25% off for 3 months + Priority call" },
  { name: "Nova Labs", score: 54, risk: "MEDIUM", reason: "Usage down 28%, 1 open ticket", offer: "15% loyalty coupon + Usage review" },
  { name: "Acme Corp", score: 12, risk: "LOW", reason: "Healthy activity & on-time billing", offer: "Value recap email" },
];
const STYLE = {
  HIGH: "bg-rose-500/15 text-rose-300 border-rose-500/30",
  MEDIUM: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  LOW: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
};
export default function ChurnPredictionPanel() {
  const [sent, setSent] = useState({});
  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.03] p-5 space-y-3">
      <h3 className="text-base font-semibold text-white">Churn Prediction & Retention Offers</h3>
      <div className="space-y-2">
        {INITIAL.map((c) => (
          <div key={c.name} className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5 rounded-lg bg-black/25 border border-white/5 text-xs">
            <div>
              <span className="font-semibold text-white">{c.name}</span>
              <span className={`ml-2 text-[10px] px-2 py-0.5 rounded-full border ${STYLE[c.risk]}`}>{c.risk} ({c.score}/100)</span>
              <p className="text-[11px] text-slate-400 mt-0.5">{c.reason} · Suggested: <span className="text-cyan-300">{c.offer}</span></p>
            </div>
            <button onClick={() => setSent((p) => ({ ...p, [c.name]: true }))} className="px-3 py-1 rounded-lg text-[11px] border border-emerald-500/40 bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-200">
              {sent[c.name] ? "Offer Sent" : "Send Offer"}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
