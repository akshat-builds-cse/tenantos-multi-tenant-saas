import { useState } from "react";

const DATA = {
  "24H": { req: "1,420", err: 18, cost: "$19.40", lat: "128 ms", bars: [42,60,38,72,55,90,64,48,80,52,70,45] },
  "7D": { req: "8,940", err: 94, cost: "$118.20", lat: "136 ms", bars: [55,70,62,88,75,92,68,84,60,78,86,72] },
  "1M": { req: "16,856", err: 473, cost: "$261.83", lat: "142 ms", bars: [35,58,44,82,66,95,52,78,61,88,74,60] },
  "3M": { req: "48,210", err: 1120, cost: "$742.50", lat: "149 ms", bars: [48,62,70,65,85,90,78,94,82,76,88,92] },
};

const TOP_ROUTES = [
  { name: "/api/projects", count: 6791, pct: 100, color: "bg-emerald-200 text-emerald-950" },
  { name: "/api/billing/invoices", count: 3210, pct: 52, color: "bg-amber-200 text-amber-950" },
  { name: "/api/webhooks/dispatch", count: 2143, pct: 38, color: "bg-orange-200 text-orange-950" },
  { name: "/api/tenants/resolve", count: 1349, pct: 26, color: "bg-violet-200 text-violet-950" },
  { name: "/api/public/plans", count: 1005, pct: 20, color: "bg-indigo-200 text-indigo-950" },
  { name: "/api/usage/events", count: 849, pct: 16, color: "bg-sky-200 text-sky-950" },
];

const TOP_REGIONS = [
  { name: "India (IN)", count: 4389, pct: 100 },
  { name: "United States (US)", count: 2948, pct: 68 },
  { name: "Singapore (SG)", count: 2317, pct: 54 },
  { name: "United Kingdom (GB)", count: 1919, pct: 44 },
  { name: "Germany (DE)", count: 1197, pct: 28 },
];

export default function UsageAnalyticsBento() {
  const [range, setRange] = useState("1M");
  const [showFilters, setShowFilters] = useState(false);
  const [tenantFilter, setTenantFilter] = useState("All Tenants");
  const d = DATA[range];

  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 text-slate-900 shadow-sm">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <h3 className="text-lg font-bold tracking-tight">Usage &amp; Analytics</h3>
          <span className="rounded-full border border-amber-300 bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-800">
            Demo Data
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-lg border border-slate-200 bg-white p-0.5 text-xs font-semibold">
            {["24H", "7D", "1M", "3M"].map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setRange(t)}
                className={`rounded-md px-2.5 py-1 transition ${range === t ? "bg-sky-100 text-sky-700" : "text-slate-500 hover:text-slate-800"}`}
              >
                {t}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setShowFilters((v) => !v)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            {showFilters ? "Hide Filters" : "Show Filters"}
          </button>
        </div>
      </div>

      {showFilters && (
        <div className="mb-4 flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-white p-3 text-xs">
          <span className="font-semibold text-slate-500">Tenant:</span>
          {["All Tenants", "Alpha Corp", "Beta Labs", "Nova SaaS"].map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTenantFilter(t)}
              className={`rounded-md border px-2.5 py-1 font-medium ${tenantFilter === t ? "border-indigo-500 bg-indigo-50 text-indigo-700" : "border-slate-200 text-slate-600"}`}
            >
              {t}
            </button>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-4 lg:col-span-2">
          <div className="mb-2 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500">Requests ({tenantFilter})</p>
              <p className="text-2xl font-bold">{d.req}</p>
            </div>
            <div className="flex gap-3 text-[11px] font-medium text-slate-500">
              <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-emerald-500" />success</span>
              <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-rose-500" />error</span>
            </div>
          </div>
          <svg viewBox="0 0 360 90" className="h-24 w-full overflow-visible">
            <polyline fill="none" stroke="#10b981" strokeWidth="2.5" points="0,68 30,52 60,60 90,34 120,48 150,24 180,50 210,38 240,18 270,42 300,30 330,44 360,26" />
            <polyline fill="none" stroke="#f43f5e" strokeWidth="1.5" points="0,84 30,84 60,82 90,72 120,84 150,84 180,84 210,78 240,84 270,84 300,82 330,84 360,84" />
          </svg>
        </div>

        <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white p-4">
          <div className="mb-2 flex w-full items-center justify-between text-xs">
            <span className="font-medium text-slate-500">Errors</span>
            <span className="text-[11px] text-slate-400">400 · 401 · 500</span>
          </div>
          <svg viewBox="0 0 120 120" className="h-28 w-28">
            <circle cx="60" cy="60" r="44" fill="none" stroke="#06b6d4" strokeWidth="14" strokeDasharray="175 102" strokeDashoffset="0" />
            <circle cx="60" cy="60" r="44" fill="none" stroke="#3b82f6" strokeWidth="14" strokeDasharray="88 189" strokeDashoffset="-175" />
            <circle cx="60" cy="60" r="44" fill="none" stroke="#0284c7" strokeWidth="14" strokeDasharray="14 263" strokeDashoffset="-263" />
            <text x="60" y="57" textAnchor="middle" className="fill-slate-900 text-[18px] font-bold">{d.err}</text>
            <text x="60" y="72" textAnchor="middle" className="fill-slate-500 text-[8px]">Total Errors</text>
          </svg>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Estimated Cost</p>
          <p className="mb-3 text-2xl font-bold">{d.cost}</p>
          <div className="flex h-24 items-end gap-1.5">
            {d.bars.map((h, i) => (
              <div key={i} className="flex-1 rounded-t bg-blue-500/80 transition-all hover:bg-blue-600" style={{ height: `${h}%` }} />
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="mb-2 text-xs font-medium text-slate-500">Top Endpoints</p>
          <div className="space-y-2 text-[11px]">
            {TOP_ROUTES.map((r) => (
              <div key={r.name} className="flex items-center justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <div className={`truncate rounded px-2 py-0.5 font-mono font-semibold ${r.color}`} style={{ width: `${Math.max(r.pct, 28)}%` }}>
                    {r.name}
                  </div>
                </div>
                <span className="font-mono text-slate-600">{r.count}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="mb-2 text-xs font-medium text-slate-500">Top Regions</p>
          <div className="space-y-2 text-[11px]">
            {TOP_REGIONS.map((c) => (
              <div key={c.name} className="flex items-center justify-between gap-2">
                <div className="flex-1">
                  <div className="truncate rounded bg-sky-100 px-2 py-0.5 font-medium text-sky-900" style={{ width: `${Math.max(c.pct, 34)}%` }}>
                    {c.name}
                  </div>
                </div>
                <span className="font-mono text-slate-600">{c.count}</span>
              </div>
            ))}
          </div>
          <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2 text-[11px]">
            <span className="text-slate-500">Avg Latency</span>
            <span className="font-bold text-teal-600">{d.lat} / req</span>
          </div>
        </div>
      </div>
    </div>
  );
}
