import { useState } from "react";

const RANGES = {
  "Last 24 Hours": {
    total: "16.8K", latency: "127ms", errRate: "0.87%", okRate: "99.13%",
    bars: [
      { t: "00:00", r: 2200, l: 118, e: 12 },
      { t: "03:00", r: 2650, l: 124, e: 18 },
      { t: "06:00", r: 3100, l: 131, e: 15 },
      { t: "09:00", r: 1750, l: 112, e: 9 },
      { t: "12:00", r: 3600, l: 142, e: 24 },
      { t: "15:00", r: 2400, l: 126, e: 11 },
      { t: "18:00", r: 3450, l: 138, e: 21 },
      { t: "21:00", r: 4120, l: 149, e: 26 },
      { t: "23:00", r: 2890, l: 122, e: 14 },
    ],
  },
  "Last 7 Days": {
    total: "112K", latency: "134ms", errRate: "1.02%", okRate: "98.98%",
    bars: [
      { t: "Mon", r: 14200, l: 129, e: 110 },
      { t: "Tue", r: 16800, l: 135, e: 142 },
      { t: "Wed", r: 15400, l: 131, e: 98 },
      { t: "Thu", r: 18900, l: 144, e: 160 },
      { t: "Fri", r: 17600, l: 138, e: 134 },
      { t: "Sat", r: 12900, l: 121, e: 88 },
      { t: "Sun", r: 16200, l: 132, e: 120 },
    ],
  },
};

const ENDPOINTS = [
  { path: "/api/projects", count: 6790, pct: 92 },
  { path: "/api/billing/invoices", count: 4210, pct: 64 },
  { path: "/api/webhooks/dispatch", count: 2980, pct: 48 },
  { path: "/api/tenants/resolve", count: 1840, pct: 32 },
];

const METHODS = [
  { label: "GET", pct: 62.4, color: "#3b82f6" },
  { label: "POST", pct: 24.1, color: "#10b981" },
  { label: "PATCH", pct: 8.5, color: "#f59e0b" },
  { label: "DELETE", pct: 5.0, color: "#ef4444" },
];

function MiniBars({ color, vals }) {
  return (
    <div className="mt-3 flex h-8 items-end gap-1">
      {vals.map((v, i) => (
        <span
          key={i}
          className={`flex-1 rounded-full ${color}`}
          style={{ height: `${v}%`, opacity: 0.72 }}
        />
      ))}
    </div>
  );
}

export default function ApiAnalyticsPro({ usage, tenantId = "alpha" }) {
  const [range, setRange] = useState("Last 24 Hours");
  const [metric, setMetric] = useState("r");
  const [activeIdx, setActiveIdx] = useState(4);

  const d = RANGES[range];
  const bars = d.bars;
  const maxVal = Math.max(...bars.map((b) => b[metric]), 1);
  const safeIdx = Math.min(activeIdx, bars.length - 1);
  const active = bars[safeIdx];
  const liveCount = usage?.requestCount ?? 40;
  const liveLimit = usage?.includedLimit ?? 1000;

  const exportCsv = () => {
    const rows = [
      "Time,Requests,LatencyMs,Errors",
      ...bars.map((b) => `${b.t},${b.r},${b.l},${b.e}`),
    ];
    const blob = new Blob([rows.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `tenantos-api-analytics-${tenantId}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const metricLabel = metric === "r" ? "Total Requests" : metric === "l" ? "Latency (ms)" : "Errors";

  return (
    <div className="rounded-3xl border border-violet-500/25 bg-[radial-gradient(circle_at_top_left,#1e1445_0%,#0b081b_48%,#070512_100%)] p-6 text-white shadow-sm">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="text-2xl font-bold tracking-tight">API Analytics</h2>
            <span className="rounded-full border border-emerald-500/30 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
              Live Quota: {liveCount} / {liveLimit}
            </span>
            <span className="rounded-full border border-amber-500/35 bg-amber-500/15 px-2 py-0.5 text-[10px] font-semibold text-amber-200">
              Demo Charts
            </span>
          </div>
          <p className="mt-0.5 text-xs text-slate-400">
            Comprehensive insights and performance metrics for your tenant APIs
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <select
            value={range}
            onChange={(e) => setRange(e.target.value)}
            className="rounded-xl border border-violet-500/25 bg-[#121029]/90 px-3 py-2 font-medium text-slate-200 shadow-sm"
          >
            {Object.keys(RANGES).map((r) => (
              <option key={r}>{r}</option>
            ))}
          </select>
          <button
            type="button"
            onClick={exportCsv}
            className="rounded-xl bg-slate-900 px-4 py-2 font-semibold text-white shadow-sm hover:bg-slate-800"
          >
            ↓ Export Report
          </button>
        </div>
      </div>

      <div className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-violet-500/25 bg-[#121029]/90 p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/15 text-xs font-bold text-emerald-600">∿</span>
            <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-600">↗ 12.5%</span>
          </div>
          <p className="mt-3 text-2xl font-bold tracking-tight">{d.total}</p>
          <p className="text-[11px] text-slate-400">Total Requests</p>
          <MiniBars color="bg-emerald-400" vals={[55,70,48,80,62,90,74,58,86,68]} />
        </div>

        <div className="rounded-2xl border border-violet-500/25 bg-[#121029]/90 p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-500/20 text-xs font-bold text-violet-300">◷</span>
            <span className="rounded-full bg-violet-500/20 px-2 py-0.5 text-[10px] font-bold text-violet-300">↘ 8.2%</span>
          </div>
          <p className="mt-3 text-2xl font-bold tracking-tight">{d.latency}</p>
          <p className="text-[11px] text-slate-400">Avg Response Time</p>
          <MiniBars color="bg-blue-400" vals={[68,54,72,46,60,84,52,66,78,58]} />
        </div>

        <div className="rounded-2xl border border-violet-500/25 bg-[#121029]/90 p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-500/15 text-xs font-bold text-rose-500">!</span>
            <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-600">↘ 2.1%</span>
          </div>
          <p className="mt-3 text-2xl font-bold tracking-tight">{d.errRate}</p>
          <p className="text-[11px] text-slate-400">Error Rate</p>
          <MiniBars color="bg-rose-400" vals={[42,58,36,64,48,52,72,44,60,40]} />
        </div>

        <div className="rounded-2xl border border-violet-500/25 bg-[#121029]/90 p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-fuchsia-500/20 text-xs font-bold text-purple-600">✓</span>
            <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-600">99.9%</span>
          </div>
          <p className="mt-3 text-2xl font-bold tracking-tight">{d.okRate}</p>
          <p className="text-[11px] text-slate-400">Success Rate</p>
          <MiniBars color="bg-purple-400" vals={[78,84,72,88,80,76,92,86,82,90]} />
        </div>
      </div>

      <div className="mb-5 rounded-2xl border border-violet-500/25 bg-[#121029]/90 p-5 shadow-sm">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-white">API Traffic Overview</h3>
            <p className="text-[11px] text-slate-400">Click any bar to inspect exact volume</p>
          </div>
          <div className="flex items-center gap-1 rounded-xl border border-violet-500/25 bg-[#121029]/90 p-1 text-[11px] font-semibold">
            {[
              { id: "r", label: "Requests" },
              { id: "l", label: "Latency" },
              { id: "e", label: "Errors" },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setMetric(tab.id)}
                className={`rounded-lg px-3 py-1 transition ${metric === tab.id ? "bg-[#121029]/90 text-white shadow-sm" : "text-slate-400 hover:text-slate-100"}`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex h-52 items-end gap-3 border-b border-rose-300/60 px-2 pt-8">
          {bars.map((b, i) => {
            const isSel = i === safeIdx;
            const pct = Math.max(Math.round((b[metric] / maxVal) * 100), 14);
            return (
              <button
                key={b.t}
                type="button"
                onClick={() => setActiveIdx(i)}
                className="relative flex h-full flex-1 flex-col items-center justify-end gap-2 focus:outline-none"
              >
                {isSel && (
                  <div className="absolute -top-9 z-10 whitespace-nowrap rounded-lg bg-slate-900 px-2.5 py-1 text-center text-[10px] text-white shadow-lg">
                    <div className="font-bold">{b[metric].toLocaleString()}{metric === "l" ? "ms" : ""}</div>
                    <div className="text-[9px] text-slate-300">{metricLabel}</div>
                  </div>
                )}
                <div
                  className={`w-full max-w-[48px] rounded-t-xl transition-all duration-200 ${
                    isSel ? "bg-emerald-500 shadow-lg shadow-emerald-500/25" : "bg-violet-500/25 hover:bg-emerald-200"
                  }`}
                  style={{ height: `${pct}%` }}
                />
                <span className={`text-[10px] ${isSel ? "font-bold text-white" : "text-slate-400"}`}>{b.t}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-violet-500/25 bg-[#121029]/90 p-5 shadow-sm">
          <h3 className="text-sm font-bold text-white">Top Endpoints by Traffic</h3>
          <p className="mb-4 text-[11px] text-slate-400">Request volume per TenantOS route</p>
          <div className="space-y-3 text-xs">
            {ENDPOINTS.map((ep) => (
              <div key={ep.path} className="flex items-center gap-3">
                <span className="w-36 shrink-0 truncate font-mono text-[11px] text-slate-300">{ep.path}</span>
                <div className="h-5 flex-1 overflow-hidden rounded-lg bg-violet-500/15">
                  <div className="h-full rounded-lg bg-emerald-500" style={{ width: `${ep.pct}%` }} />
                </div>
                <span className="w-12 text-right font-mono text-[11px] font-semibold text-slate-200">{ep.count}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-violet-500/25 bg-[#121029]/90 p-5 shadow-sm">
          <h3 className="text-sm font-bold text-white">Request Methods</h3>
          <p className="mb-3 text-[11px] text-slate-400">Distribution by HTTP method</p>
          <div className="flex flex-wrap items-center justify-around gap-4">
            <svg viewBox="0 0 120 120" className="h-32 w-32">
              <circle cx="60" cy="60" r="42" fill="none" stroke="#3b82f6" strokeWidth="16" strokeDasharray="164 100" />
              <circle cx="60" cy="60" r="42" fill="none" stroke="#10b981" strokeWidth="16" strokeDasharray="64 200" strokeDashoffset="-164" />
              <circle cx="60" cy="60" r="42" fill="none" stroke="#f59e0b" strokeWidth="16" strokeDasharray="22 242" strokeDashoffset="-228" />
              <circle cx="60" cy="60" r="42" fill="none" stroke="#ef4444" strokeWidth="16" strokeDasharray="14 250" strokeDashoffset="-250" />
              <text x="60" y="57" textAnchor="middle" className="fill-slate-900 text-[13px] font-bold">GET</text>
              <text x="60" y="72" textAnchor="middle" className="fill-blue-600 text-[10px] font-bold">62.4%</text>
            </svg>
            <div className="space-y-2 text-xs">
              {METHODS.map((m) => (
                <div key={m.label} className="flex items-center justify-between gap-6">
                  <span className="flex items-center gap-2 font-medium text-slate-200">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: m.color }} />
                    {m.label}
                  </span>
                  <span className="font-mono font-semibold text-white">{m.pct}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
