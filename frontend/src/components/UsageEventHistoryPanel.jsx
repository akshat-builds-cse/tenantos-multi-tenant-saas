import React from "react";
const EVENTS = [
  { id: "evt_91a4", tenant: "alpha", project: "proj_sso", method: "POST", endpoint: "/api/projects", utc: "2026-12-20T11:52:10Z", status: 201, billable: true, period: "2026-12" },
  { id: "evt_91a3", tenant: "alpha", project: "proj_billing", method: "GET", endpoint: "/api/billing", utc: "2026-12-20T11:48:04Z", status: 200, billable: true, period: "2026-12" },
  { id: "evt_91a2", tenant: "nova", project: "proj_api", method: "PATCH", endpoint: "/api/projects/p2", utc: "2026-12-20T11:41:29Z", status: 200, billable: true, period: "2026-12" },
  { id: "evt_91a1", tenant: "orbit", project: "proj_core", method: "POST", endpoint: "/api/projects", utc: "2026-12-20T11:36:18Z", status: 402, billable: false, period: "2026-12" },
];
export default function UsageEventHistoryPanel() {
  const exportCsv = () => {
    const hdr = ["Event ID", "Tenant", "Project", "Method", "Endpoint", "Timestamp (UTC)", "Status", "Billable", "Period"];
    const rows = EVENTS.map((e) => [e.id, e.tenant, e.project, e.method, e.endpoint, e.utc, e.status, e.billable ? "Billable" : "Non-billable", e.period]);
    const csv = [hdr, ...rows].map((r) => r.map((v) => `"${v}"`).join(",")).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = "tenantos-usage-events.csv";
    a.click();
  };
  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.03] p-5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="text-base font-semibold text-white">Usage Event History & Forecast</h3>
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300">Demo Data</span>
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-500/15 border border-cyan-500/30 text-cyan-300">Forecast: 13,860 reqs / mo</span>
        </div>
        <button onClick={exportCsv} className="px-3 py-1 rounded-lg text-xs border border-emerald-500/40 bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-200">Export Events CSV</button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-xs text-left min-w-[680px]">
          <thead className="text-slate-400 border-b border-white/10">
            <tr><th className="py-2">Event ID</th><th>Tenant</th><th>Project</th><th>Endpoint</th><th>UTC Time</th><th>Status</th><th>Billable</th><th>Period</th></tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {EVENTS.map((e) => (
              <tr key={e.id}>
                <td className="py-2 font-mono text-slate-300">{e.id}</td>
                <td>{e.tenant}</td>
                <td className="font-mono text-slate-400">{e.project}</td>
                <td className="font-mono text-cyan-300">{e.method} {e.endpoint}</td>
                <td className="font-mono text-[11px] text-slate-400">{e.utc}</td>
                <td className={e.status < 300 ? "text-emerald-300" : "text-rose-300"}>{e.status}</td>
                <td><span className={`px-2 py-0.5 rounded-full text-[10px] border ${e.billable ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/30" : "bg-slate-500/15 text-slate-300 border-white/15"}`}>{e.billable ? "Billable" : "Excluded"}</span></td>
                <td className="text-slate-400">{e.period}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
