import { useMemo, useState } from "react";

const SERVICES = [
  { key: "projects", label: "Projects API", color: "#3b82f6", cls: "bg-blue-500" },
  { key: "billing", label: "Billing API", color: "#a855f7", cls: "bg-purple-500" },
  { key: "webhooks", label: "Webhooks", color: "#f43f5e", cls: "bg-rose-500" },
  { key: "auth", label: "Auth & RBAC", color: "#10b981", cls: "bg-emerald-500" },
  { key: "audit", label: "Audit Logs", color: "#f59e0b", cls: "bg-amber-500" },
  { key: "exports", label: "CSV Exports", color: "#06b6d4", cls: "bg-cyan-500" },
];

const DAILY_BASE = [
  { day: "Dec 01", projects: 210, billing: 75, webhooks: 48, auth: 22, audit: 18, exports: 9 },
  { day: "Dec 03", projects: 245, billing: 84, webhooks: 56, auth: 25, audit: 21, exports: 11 },
  { day: "Dec 05", projects: 280, billing: 92, webhooks: 64, auth: 30, audit: 24, exports: 12 },
  { day: "Dec 07", projects: 230, billing: 78, webhooks: 51, auth: 24, audit: 19, exports: 8 },
  { day: "Dec 09", projects: 310, billing: 108, webhooks: 72, auth: 34, audit: 28, exports: 15 },
  { day: "Dec 11", projects: 295, billing: 96, webhooks: 62, auth: 29, audit: 25, exports: 13 },
  { day: "Dec 13", projects: 198, billing: 66, webhooks: 44, auth: 20, audit: 16, exports: 7 },
  { day: "Dec 15", projects: 325, billing: 112, webhooks: 78, auth: 36, audit: 30, exports: 16 },
  { day: "Dec 17", projects: 342, billing: 118, webhooks: 82, auth: 38, audit: 31, exports: 18 },
  { day: "Dec 19", projects: 308, billing: 104, webhooks: 69, auth: 33, audit: 27, exports: 14 },
  { day: "Dec 20", projects: 330, billing: 114, webhooks: 76, auth: 35, audit: 29, exports: 17 },
];

const fmtK = (n) => (n >= 1000 ? `${(n / 1000).toFixed(1)}K` : String(n));

export default function UsageAnalyticsDark() {
  const [range, setRange] = useState("Dec 01 - Dec 20, 2026");
  const [chartType, setChartType] = useState("bar");
  const [refreshedAt, setRefreshedAt] = useState("Just now");

  const mult = range.includes("7D") ? 0.55 : range.includes("90D") ? 2.4 : 1;

  const series = useMemo(
    () =>
      DAILY_BASE.map((r) => {
        const scaled = { day: r.day };
        let total = 0;
        SERVICES.forEach((s) => {
          const val = Math.round(r[s.key] * mult);
          scaled[s.key] = val;
          total += val;
        });
        scaled.total = total;
        return scaled;
      }),
    [mult]
  );

  const totals = useMemo(() => {
    const t = { all: 0 };
    SERVICES.forEach((s) => (t[s.key] = 0));
    series.forEach((r) => {
      SERVICES.forEach((s) => (t[s.key] += r[s.key]));
      t.all += r.total;
    });
    return t;
  }, [series]);

  const maxDay = Math.max(...series.map((r) => r.total), 1);
  const recent7 = series.slice(-7);

  const exportCsv = () => {
    const header = ["Date", ...SERVICES.map((s) => s.label), "Total"].join(",");
    const rows = series.map((r) => [r.day, ...SERVICES.map((s) => r[s.key]), r.total].join(","));
    const blob = new Blob([[header, ...rows].join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "tenantos-usage-analytics.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const linePoints = series
    .map((r, i) => {
      const x = (i / Math.max(series.length - 1, 1)) * 560;
      const y = 150 - (r.total / maxDay) * 130;
      return `${x},${y}`;
    })
    .join(" ");

  return (
    <div className="rounded-2xl border border-slate-800 bg-[#0b0d10] p-5 text-slate-100 shadow-2xl">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="text-xl font-bold tracking-tight">Usage Analytics</h2>
            <span className="rounded-full border border-amber-500/40 bg-amber-500/10 px-2 py-0.5 text-[10px] font-semibold text-amber-300">
              Demo Data
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-400">
            Monitor API usage and service metrics • Updated {refreshedAt} (Asia/Kolkata)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <button
            type="button"
            onClick={() => setRefreshedAt(new Date().toLocaleTimeString("en-IN"))}
            className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 font-medium text-slate-200 hover:border-slate-500"
          >
            ↻ Refresh
          </button>
          <button
            type="button"
            onClick={exportCsv}
            className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 font-medium text-slate-200 hover:border-slate-500"
          >
            ↓ Export CSV
          </button>
          <select
            value={range}
            onChange={(e) => setRange(e.target.value)}
            className="rounded-lg border border-cyan-500/40 bg-slate-900 px-2.5 py-1.5 font-medium text-cyan-200 focus:outline-none"
          >
            <option>Last 7D</option>
            <option>Dec 01 - Dec 20, 2026</option>
            <option>Last 90D</option>
          </select>
        </div>
      </div>

      <div className="mb-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4 xl:grid-cols-7">
        <div className="rounded-xl border border-slate-800 bg-[#12161b] p-3">
          <p className="text-[11px] text-slate-400">Total Usage</p>
          <p className="mt-1 text-xl font-bold text-cyan-300">{fmtK(totals.all)}</p>
        </div>
        {SERVICES.map((s) => (
          <div key={s.key} className="rounded-xl border border-slate-800 bg-[#12161b] p-3">
            <p className="truncate text-[11px] text-slate-400">{s.label}</p>
            <p className="mt-1 text-xl font-bold text-white">{fmtK(totals[s.key])}</p>
          </div>
        ))}
      </div>

      <div className="mb-4 rounded-xl border border-slate-800 bg-[#12161b] p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-bold text-white">Usage Trends</h3>
            <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] text-slate-400">{range}</span>
          </div>
          <div className="flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-950 p-0.5 text-[11px] font-semibold">
            <button
              type="button"
              onClick={() => setChartType("bar")}
              className={`rounded-md px-2.5 py-1 ${chartType === "bar" ? "bg-cyan-500 text-slate-950" : "text-slate-400 hover:text-white"}`}
            >
              Bars
            </button>
            <button
              type="button"
              onClick={() => setChartType("line")}
              className={`rounded-md px-2.5 py-1 ${chartType === "line" ? "bg-cyan-500 text-slate-950" : "text-slate-400 hover:text-white"}`}
            >
              Line
            </button>
          </div>
        </div>

        <div className="mb-3 flex flex-wrap justify-end gap-3 text-[10px] text-slate-400">
          {SERVICES.map((s) => (
            <span key={s.key} className="flex items-center gap-1.5">
              <span className={`h-2 w-2 rounded-sm ${s.cls}`} />
              {s.label}
            </span>
          ))}
        </div>

        {chartType === "bar" ? (
          <div className="flex h-44 items-end gap-3 border-b border-slate-800 px-2 pb-1 pt-4">
            {series.map((r) => (
              <div key={r.day} className="flex h-full flex-1 flex-col items-center justify-end gap-1.5">
                <div
                  className="flex w-full max-w-[26px] flex-col-reverse overflow-hidden rounded-t"
                  style={{ height: `${Math.max((r.total / maxDay) * 100, 8)}%` }}
                  title={`${r.day}: ${r.total} calls`}
                >
                  {SERVICES.map((s) => (
                    <div
                      key={s.key}
                      className={s.cls}
                      style={{ height: `${(r[s.key] / r.total) * 100}%` }}
                    />
                  ))}
                </div>
                <span className="text-[10px] text-slate-500">{r.day.replace("Dec ", "D")}</span>
              </div>
            ))}
          </div>
        ) : (
          <svg viewBox="0 0 560 165" className="h-44 w-full overflow-visible">
            <line x1="0" y1="150" x2="560" y2="150" stroke="#1f2937" strokeWidth="1" />
            <polyline fill="none" stroke="#06b6d4" strokeWidth="2.5" points={linePoints} />
            {series.map((r, i) => {
              const x = (i / Math.max(series.length - 1, 1)) * 560;
              const y = 150 - (r.total / maxDay) * 130;
              return <circle key={r.day} cx={x} cy={y} r="3.5" fill="#06b6d4" />;
            })}
          </svg>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-800 bg-[#12161b] p-4">
          <h3 className="text-sm font-bold text-white">Recent Daily Usage</h3>
          <p className="mb-3 text-[11px] text-slate-400">API calls for the last 7 snapshots in selected range</p>
          <div className="space-y-2.5 text-xs">
            {recent7.map((r) => (
              <div key={r.day} className="flex items-center gap-3">
                <span className="w-12 shrink-0 text-[11px] text-slate-400">{r.day}</span>
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-800">
                  <div
                    className="h-full rounded-full bg-cyan-500"
                    style={{ width: `${Math.round((r.total / maxDay) * 100)}%` }}
                  />
                </div>
                <span className="w-12 shrink-0 text-right font-mono text-[11px] text-slate-300">{fmtK(r.total)}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#12161b] p-4">
          <h3 className="text-sm font-bold text-white">Service Distribution</h3>
          <p className="mb-3 text-[11px] text-slate-400">Breakdown of usage by TenantOS module</p>
          <div className="space-y-2.5 text-xs">
            {SERVICES.map((s) => {
              const pct = totals.all ? ((totals[s.key] / totals.all) * 100).toFixed(1) : "0.0";
              return (
                <div key={s.key} className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2 text-slate-300">
                    <span className={`h-2 w-2 rounded-full ${s.cls}`} />
                    {s.label}
                  </span>
                  <div className="flex items-center gap-3 font-mono text-[11px]">
                    <span className="text-slate-400">{pct}%</span>
                    <span className="w-12 text-right font-semibold text-white">{fmtK(totals[s.key])}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
