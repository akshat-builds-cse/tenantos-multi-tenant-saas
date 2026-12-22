import React, { useState } from "react";
const SEED = [
  { id: "proj_alpha", name: "Alpha SSO Gateway", owner: "Akshat", totalReq: 65000, billable: 62000, unit: 0.001, archived: false },
  { id: "proj_bill", name: "Stripe Billing Sync", owner: "Priya", totalReq: 28000, billable: 26400, unit: 0.001, archived: false },
  { id: "proj_audit", name: "SOC2 Audit Export", owner: "Rohan", totalReq: 12000, billable: 10900, unit: 0.001, archived: false },
];
export default function ProjectCostEstimatorPanel() {
  const [rows, setRows] = useState(SEED);
  const toggleArchive = (id) => setRows((r) => r.map((x) => (x.id === id ? { ...x, archived: !x.archived } : x)));
  const exportCsv = () => {
    const hdr = ["Project", "Owner", "Total Req", "Billable", "Unit Cost", "Est Monthly ($)", "Archived"];
    const body = rows.map((p) => [p.name, p.owner, p.totalReq, p.billable, p.unit, (p.billable * p.unit).toFixed(2), p.archived]);
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([[hdr, ...body].map((r) => r.join(",")).join("\n")], { type: "text/csv" }));
    a.download = "tenantos-project-costs.csv";
    a.click();
  };
  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.03] p-5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <h3 className="text-base font-semibold text-white">Project Cost Estimator</h3>
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300">Demo Data</span>
        </div>
        <button onClick={exportCsv} className="px-3 py-1 rounded-lg text-xs border border-emerald-500/40 bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-200">Export Projects CSV</button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-xs text-left min-w-[580px]">
          <thead className="text-slate-400 border-b border-white/10">
            <tr><th className="py-2">Project</th><th>Owner</th><th>Total Req</th><th>Billable</th><th>Cost/Req</th><th>Est Monthly</th><th className="text-right">Status</th></tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {rows.map((p) => (
              <tr key={p.id} className={p.archived ? "opacity-50" : ""}>
                <td className="py-2 font-medium text-white">{p.name}</td>
                <td className="text-slate-300">{p.owner}</td>
                <td>{p.totalReq.toLocaleString()}</td>
                <td className="text-cyan-300">{p.billable.toLocaleString()}</td>
                <td className="font-mono text-slate-400">${p.unit}</td>
                <td className="font-semibold text-emerald-300">${(p.billable * p.unit).toFixed(2)}</td>
                <td className="text-right"><button onClick={() => toggleArchive(p.id)} className="text-amber-300 hover:underline">{p.archived ? "Restore" : "Archive"}</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
