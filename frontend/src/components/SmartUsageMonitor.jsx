import React from "react";
const METRICS = [
  { label: "API Requests", used: 9240, limit: 10000, unit: "calls" },
  { label: "Storage Usage", used: 42, limit: 50, unit: "GB" },
  { label: "User Seats", used: 18, limit: 25, unit: "seats" },
];
export default function SmartUsageMonitor() {
  const items = METRICS.map((m) => {
    const pct = Math.min(100, Math.round((m.used / m.limit) * 100));
    const status = pct >= 100 ? "LIMIT" : pct >= 80 ? "WARN" : "OK";
    return { ...m, pct, status };
  });
  const alerts = items.filter((i) => i.status !== "OK");
  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.03] p-5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-base font-semibold text-white">Smart Usage Monitoring</h3>
        {alerts.length > 0 && (
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-200">
            {alerts.length} limit alert(s)
          </span>
        )}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {items.map((i) => (
          <div key={i.label} className="rounded-lg border border-white/10 bg-black/25 p-3 space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-slate-200 font-medium">{i.label}</span>
              <span className={i.status === "LIMIT" ? "text-rose-300" : i.status === "WARN" ? "text-amber-300" : "text-emerald-300"}>{i.pct}%</span>
            </div>
            <div className="h-2 rounded-full bg-white/10 overflow-hidden">
              <div className={`h-full rounded-full ${i.status === "LIMIT" ? "bg-rose-500" : i.status === "WARN" ? "bg-amber-400" : "bg-emerald-400"}`} style={{ width: `${i.pct}%` }} />
            </div>
            <p className="text-[11px] text-slate-400">{i.used.toLocaleString()} / {i.limit.toLocaleString()} {i.unit}{i.status !== "OK" ? " · Auto-alert triggered" : ""}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
