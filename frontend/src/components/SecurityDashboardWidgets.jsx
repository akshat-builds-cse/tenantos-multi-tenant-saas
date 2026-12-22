import React, { useMemo, useState } from "react";
const WIDGETS = [
  { label: "Total Tenants", value: "1,250", sub: "+12% growth (demo)" },
  { label: "Active Tenants", value: "1,196", sub: "95.7% healthy" },
  { label: "Suspended Tenants", value: "54", sub: "Dunning / overdue" },
  { label: "ARR (Annualized)", value: "$38,400", sub: "MRR × 12" },
  { label: "Churn Rate", value: "2.4%", sub: "-0.6% vs last mo" },
  { label: "Most Popular Plan", value: "Pro Annual", sub: "61% of paid orgs" },
];
const EVENTS = [
  { time: "12:41 PM", actor: "billing@acme.io", role: "Billing Manager", action: "SUBSCRIPTION_CHANGED", detail: "Pro Monthly → Enterprise Annual", ip: "103.21.244.12", level: "INFO" },
  { time: "12:18 PM", actor: "admin@acme.io", role: "Tenant Admin", action: "PERMISSION_CHANGED", detail: "Granted billing:read to auditor", ip: "103.21.244.12", level: "INFO" },
  { time: "11:54 AM", actor: "unknown@nova.io", role: "Guest", action: "FAILED_LOGIN_ALERT", detail: "5 failed attempts (flagged)", ip: "185.220.101.8", level: "ALERT" },
  { time: "10:30 AM", actor: "dev@orbit.io", role: "Developer", action: "API_KEY_EXPIRING", detail: "sk_live_...9a2f expires in 3 days", ip: "49.36.118.44", level: "WARN" },
];
const BADGE = {
  INFO: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  WARN: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  ALERT: "bg-rose-500/15 text-rose-300 border-rose-500/30",
};
export default function SecurityDashboardWidgets() {
  const [q, setQ] = useState("");
  const filtered = useMemo(() => EVENTS.filter((e) => `${e.actor} ${e.role} ${e.action} ${e.detail} ${e.ip}`.toLowerCase().includes(q.toLowerCase())), [q]);
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {WIDGETS.map((w) => (
          <div key={w.label} className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
            <p className="text-[11px] text-slate-400">{w.label}</p>
            <p className="mt-1 text-lg font-semibold text-white">{w.value}</p>
            <p className="text-[10px] text-cyan-300">{w.sub}</p>
          </div>
        ))}
      </div>
      <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h4 className="text-sm font-semibold text-white">Security & Audit Activity Log</h4>
            <p className="text-[11px] text-slate-400">Tracks who, when, what changed, IP address & suspicious alerts</p>
          </div>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search actor, action, IP..." className="px-2.5 py-1 rounded-lg bg-black/40 border border-white/15 text-xs text-white" />
        </div>
        <div className="space-y-1.5">
          {filtered.map((e, idx) => (
            <div key={idx} className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-lg bg-black/25 border border-white/5 text-xs">
              <div className="flex items-center gap-2">
                <span className={`text-[10px] px-2 py-0.5 rounded-full border ${BADGE[e.level]}`}>{e.level}</span>
                <span className="font-mono text-slate-200">{e.action}</span>
                <span className="text-slate-400">{e.detail}</span>
              </div>
              <div className="text-[11px] text-slate-400 font-mono">{e.actor} ({e.role}) · {e.ip} · {e.time}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
