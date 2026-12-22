import { useMemo, useState } from "react";

const DEMO_SUBS = [
  { id: "s1", name: "Alpha Corp", email: "billing@alpha-corp.example", plan: "Enterprise", product: "Platform +2", method: "Mastercard •••• 8482", nextInv: "Jan 20, 2027", started: "Dec 01, 2026", renewal: "Dec 01, 2027", status: "Active", mrr: 199 },
  { id: "s2", name: "Beta Labs", email: "ops@betalabs.example", plan: "Starter", product: "Platform", method: "Visa •••• 8876", nextInv: "Jan 05, 2027", started: "Nov 05, 2026", renewal: "Nov 05, 2027", status: "Error", mrr: 0 },
  { id: "s3", name: "Nova SaaS", email: "finance@novasaas.example", plan: "Pro Growth", product: "Platform +1", method: "UPI AutoPay", nextInv: "Jan 18, 2027", started: "Oct 18, 2026", renewal: "Oct 18, 2027", status: "Active", mrr: 29 },
  { id: "s4", name: "Vertex AI Hub", email: "admin@vertexhub.example", plan: "Enterprise", product: "Platform +1", method: "Visa •••• 4521", nextInv: "Jan 26, 2027", started: "Sep 26, 2026", renewal: "Sep 26, 2027", status: "Active", mrr: 199 },
  { id: "s5", name: "Pulse Retail", email: "accounts@pulseretail.example", plan: "Pro Growth", product: "Platform", method: "Mastercard •••• 1163", nextInv: "Jan 11, 2027", started: "Nov 11, 2026", renewal: "Nov 11, 2027", status: "Error", mrr: 29 },
];

export default function SubscribersDirectory() {
  const [query, setQuery] = useState("");
  const [planFilter, setPlanFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  const filtered = useMemo(
    () =>
      DEMO_SUBS.filter((s) => {
        const q = query.toLowerCase();
        const matchQ = s.name.toLowerCase().includes(q) || s.email.toLowerCase().includes(q);
        const matchP = planFilter === "All" || s.plan === planFilter;
        const matchS = statusFilter === "All" || s.status === statusFilter;
        return matchQ && matchP && matchS;
      }),
    [query, planFilter, statusFilter]
  );

  const mrr = DEMO_SUBS.reduce((sum, s) => sum + s.mrr, 0);
  const arr = mrr * 12;
  const activeCount = DEMO_SUBS.filter((s) => s.status === "Active").length;
  const errorCount = DEMO_SUBS.filter((s) => s.status === "Error").length;

  return (
    <div className="rounded-2xl border border-violet-500/25 bg-[#121029]/90 p-5 text-white shadow-sm">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <h2 className="text-xl font-bold tracking-tight">Subscribers</h2>
          <span className="rounded-full border border-amber-500/35 bg-amber-500/15 px-2 py-0.5 text-[10px] font-semibold text-amber-200">
            Demo Data
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search tenant..."
            className="w-44 rounded-lg border border-violet-500/25 bg-[#121029]/90 px-3 py-1.5 focus:border-blue-500 focus:outline-none"
          />
          <select
            value={planFilter}
            onChange={(e) => setPlanFilter(e.target.value)}
            className="rounded-lg border border-violet-500/25 bg-[#121029]/90 px-2.5 py-1.5 font-medium"
          >
            {["All", "Starter", "Pro Growth", "Enterprise"].map((p) => (
              <option key={p} value={p}>{p === "All" ? "Plan: All" : p}</option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-violet-500/25 bg-[#121029]/90 px-2.5 py-1.5 font-medium"
          >
            {["All", "Active", "Error"].map((s) => (
              <option key={s} value={s}>{s === "All" ? "Status: All" : s}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-5">
        <div className="rounded-xl border border-violet-500/25 p-3">
          <p className="text-[11px] font-semibold text-slate-400">Total Subscribers</p>
          <p className="mt-1 text-xl font-bold">{DEMO_SUBS.length}</p>
          <p className="text-[10px] font-semibold text-emerald-600">{activeCount} Active</p>
        </div>
        <div className="rounded-xl border border-violet-500/25 p-3">
          <p className="text-[11px] font-semibold text-slate-400">MRR</p>
          <p className="mt-1 text-xl font-bold">${mrr.toLocaleString()}</p>
          <p className="text-[10px] text-slate-400">Monthly Recurring</p>
        </div>
        <div className="rounded-xl border border-violet-500/25 p-3">
          <p className="text-[11px] font-semibold text-slate-400">ARR</p>
          <p className="mt-1 text-xl font-bold">${arr.toLocaleString()}</p>
          <p className="text-[10px] text-slate-400">Annualized Run Rate</p>
        </div>
        <div className="rounded-xl border border-violet-500/25 p-3">
          <p className="text-[11px] font-semibold text-slate-400">Payments</p>
          <p className="mt-1 text-xl font-bold text-emerald-600">{activeCount} OK</p>
          <p className="text-[10px] font-semibold text-rose-500">{errorCount} Failed</p>
        </div>
        <div className="rounded-xl border border-violet-500/25 p-3">
          <p className="text-[11px] font-semibold text-slate-400">Renewal Health</p>
          <p className="mt-1 text-xl font-bold">{Math.round((activeCount / DEMO_SUBS.length) * 100)}%</p>
          <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-violet-500/15">
            <div className="h-full rounded-full bg-emerald-500" style={{ width: `${Math.round((activeCount / DEMO_SUBS.length) * 100)}%` }} />
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="border-y border-violet-500/25 bg-[#121029]/90 text-[10px] uppercase tracking-wide text-slate-400">
            <tr>
              <th className="py-2.5 pl-3 pr-3">Customer</th>
              <th className="py-2.5 pr-3">Subscription</th>
              <th className="py-2.5 pr-3">Product</th>
              <th className="py-2.5 pr-3">Payment Method</th>
              <th className="py-2.5 pr-3">Next Invoice</th>
              <th className="py-2.5 pr-3">Renewal</th>
              <th className="py-2.5 pr-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            {filtered.map((s) => (
              <tr key={s.id} className="hover:bg-[#121029]/90">
                <td className="py-3 pl-3 pr-3">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-900 text-[10px] font-bold text-white">
                      {s.name.slice(0, 2).toUpperCase()}
                    </span>
                    <div>
                      <p className="font-semibold text-white">{s.name}</p>
                      <p className="text-[10px] text-slate-400">{s.email}</p>
                    </div>
                  </div>
                </td>
                <td className="py-3 pr-3 font-medium">{s.plan}</td>
                <td className="py-3 pr-3 text-slate-300">{s.product}</td>
                <td className="py-3 pr-3 font-mono text-[11px] text-slate-200">{s.method}</td>
                <td className="py-3 pr-3 text-slate-300">{s.nextInv}</td>
                <td className="py-3 pr-3 text-slate-300">{s.renewal}</td>
                <td className="py-3 pr-3">
                  <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${s.status === "Active" ? "bg-emerald-500/15 text-emerald-300" : "bg-rose-500/15 text-rose-300"}`}>
                    {s.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
