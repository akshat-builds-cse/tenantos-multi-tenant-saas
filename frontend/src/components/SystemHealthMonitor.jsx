import React, { useState } from "react";
const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000";
export default function SystemHealthMonitor() {
  const [data, setData] = useState({ uptime: "99.94%", latencyMs: 42, failures: 1, memory: "64 MB", status: "Healthy", checkedAt: "Not yet polled" });
  const [loading, setLoading] = useState(false);
  const refresh = async () => {
    setLoading(true);
    const t0 = performance.now();
    try {
      const [hRes, mRes, iRes] = await Promise.all([
        fetch(`${API_BASE}/api/health`, { credentials: "include" }),
        fetch(`${API_BASE}/api/metrics`, { credentials: "include" }),
        fetch(`${API_BASE}/api/integrations/health`, { credentials: "include" }),
      ]);
      const h = await hRes.json();
      const m = await mRes.json();
      const i = await iRes.json();
      const failCount = Array.isArray(i?.data) ? i.data.filter((s) => s.status === "Failed").length : 0;
      setData({
        uptime: `${Math.round((m.uptimeSec || 0) / 60)}m live`,
        latencyMs: Math.round(performance.now() - t0),
        failures: failCount,
        memory: `${m?.memoryMB?.rss || 0} MB RSS`,
        status: h.dbStatus === "connected" && failCount === 0 ? "Healthy" : "Degraded",
        checkedAt: new Date().toLocaleTimeString(),
      });
    } catch {
      setData((d) => ({ ...d, status: "Unreachable", latencyMs: Math.round(performance.now() - t0), checkedAt: new Date().toLocaleTimeString() }));
    } finally { setLoading(false); }
  };
  const cards = [
    { label: "Service Status", value: data.status, cls: data.status === "Healthy" ? "text-emerald-300" : "text-rose-300" },
    { label: "API Uptime", value: data.uptime, cls: "text-white" },
    { label: "Response Time", value: `${data.latencyMs} ms`, cls: "text-cyan-300" },
    { label: "Integration Failures", value: data.failures, cls: data.failures > 0 ? "text-amber-300" : "text-emerald-300" },
    { label: "Memory Usage", value: data.memory, cls: "text-white" },
  ];
  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.03] p-5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-semibold text-white">System Health Monitor</h3>
          <p className="text-[11px] text-slate-400">Live probe of /api/health, /api/metrics & /api/integrations/health · Last check: {data.checkedAt}</p>
        </div>
        <button onClick={refresh} disabled={loading} className="px-3 py-1.5 rounded-lg text-xs font-medium bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-500/40 text-cyan-200 disabled:opacity-50">
          {loading ? "Checking..." : "Run Health Check"}
        </button>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {cards.map((c) => (
          <div key={c.label} className="rounded-lg border border-white/10 bg-black/25 p-3">
            <p className="text-[11px] text-slate-400">{c.label}</p>
            <p className={`mt-1 text-base font-semibold ${c.cls}`}>{c.value}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
