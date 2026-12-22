import React, { useState } from "react";
const INIT_EVENTS = [
  { id: "wh_evt_701", event: "invoice.payment_failed", idempKey: "idk_701_a", status: "Failed (502)", reason: "Backend timeout" },
  { id: "wh_evt_700", event: "checkout.session.completed", idempKey: "idk_700_b", status: "Delivered (200)", reason: "OK" },
];
export default function EventReplayPanel() {
  const [events, setEvents] = useState(INIT_EVENTS);
  const [lastSync, setLastSync] = useState("2026-12-20 17:10 UTC");
  const [syncMsg, setSyncMsg] = useState("");
  const replay = (id) => setEvents((list) => list.map((e) => (e.id === id ? { ...e, status: "Replayed (200)", reason: "Idempotent — no duplicate invoice" } : e)));
  const manualSync = () => {
    setLastSync(new Date().toISOString().replace("T", " ").slice(0, 16) + " UTC");
    setSyncMsg("Manual Stripe meter sync complete (0 drift)");
  };
  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.03] p-5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-semibold text-white">Stripe Meter Sync & Event Replay</h3>
          <p className="text-[11px] text-slate-400">Primary: Stripe Test/Dual-Mode · Customer: <span className="font-mono text-slate-300">cus_demo_alpha</span> · Sub: <span className="font-mono text-slate-300">sub_demo_pro</span> · Last sync: {lastSync}</p>
        </div>
        <button onClick={manualSync} className="px-3 py-1.5 rounded-lg text-xs font-medium bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-500/40 text-cyan-200">Manual Stripe Sync</button>
      </div>
      {syncMsg && <p className="text-[11px] text-emerald-300">{syncMsg}</p>}
      <div className="space-y-1.5">
        {events.map((e) => (
          <div key={e.id} className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-lg bg-black/25 border border-white/5 text-xs">
            <div><span className="font-mono text-white">{e.id}</span> · <span className="text-cyan-300">{e.event}</span> <span className="text-[10px] font-mono text-slate-500">({e.idempKey})</span><p className="text-[11px] text-slate-400">{e.reason}</p></div>
            <div className="flex items-center gap-2">
              <span className={`text-[10px] px-2 py-0.5 rounded-full border ${e.status.includes("Failed") ? "bg-rose-500/15 text-rose-300 border-rose-500/30" : "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"}`}>{e.status}</span>
              {e.status.includes("Failed") && <button onClick={() => replay(e.id)} className="px-2.5 py-1 rounded text-[11px] border border-emerald-500/40 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25">Replay Event</button>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
