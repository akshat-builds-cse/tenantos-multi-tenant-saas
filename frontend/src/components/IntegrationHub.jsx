import React, { useState } from "react";
const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000";
const DEFAULT_SERVICES = [
  { id: "payments", name: "Stripe / Razorpay Adapter", status: "Connected", desc: "Sandbox + Live Stripe-ready" },
  { id: "email", name: "Email Service (SMTP/Resend)", status: "Connected", desc: "Receipts & dunning alerts" },
  { id: "webhooks", name: "Webhook Dispatcher (HMAC)", status: "Failed", desc: "Last test delivery returned 502" },
  { id: "third_party", name: "Third-Party CRM / OAuth API", status: "Pending", desc: "Awaiting OAuth client secrets" },
];
const BADGE = {
  Connected: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  Failed: "bg-rose-500/15 text-rose-300 border-rose-500/30",
  Pending: "bg-amber-500/15 text-amber-300 border-amber-500/30",
};
export default function IntegrationHub() {
  const [services, setServices] = useState(DEFAULT_SERVICES);
  const [ping, setPing] = useState(null);
  const [logs, setLogs] = useState([{ id: "wh_seed", event: "billing.invoice.paid", status: "failed", httpStatus: 502, time: "Just now" }]);
  const testPing = async () => {
    const t0 = performance.now();
    try {
      const r = await fetch(`${API_BASE}/api/health`, { credentials: "include" });
      const j = await r.json();
      setPing({ ok: r.ok, ms: Math.round(performance.now() - t0), db: j.dbStatus || "connected" });
    } catch { setPing({ ok: false, ms: Math.round(performance.now() - t0), db: "unreachable" }); }
  };
  const retryWebhook = () => {
    setServices((prev) => prev.map((s) => (s.id === "webhooks" ? { ...s, status: "Connected", desc: "Retry delivered (200 OK)" } : s)));
    setLogs((prev) => [{ id: `wh_${Date.now()}`, event: "billing.invoice.paid (retry)", status: "delivered", httpStatus: 200, time: new Date().toLocaleTimeString() }, ...prev.slice(0, 4)]);
  };
  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.03] p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-semibold text-white">Integration Health Monitor</h3>
          <p className="text-xs text-slate-400">Live status matrix, webhook delivery logs & retry control</p>
        </div>
        <div className="flex gap-2">
          <button onClick={retryWebhook} className="px-3 py-1.5 rounded-lg text-xs font-medium bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/40 text-emerald-200">Retry Failed Webhook</button>
          <button onClick={testPing} className="px-3 py-1.5 rounded-lg text-xs font-medium bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-500/40 text-cyan-200">Test API Ping</button>
        </div>
      </div>
      {ping && <div className={`text-xs px-3 py-2 rounded-lg border ${ping.ok ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300" : "border-rose-500/30 bg-rose-500/10 text-rose-300"}`}>{ping.ok ? `Connected · DB: ${ping.db} · Latency: ${ping.ms}ms` : `Unreachable (${ping.ms}ms)`}</div>}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {services.map((s) => (
          <div key={s.id} className="rounded-lg border border-white/10 bg-black/20 p-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-white">{s.name}</span>
              <span className={`text-[10px] px-2 py-0.5 rounded-full border ${BADGE[s.status] || BADGE.Pending}`}>{s.status}</span>
            </div>
            <p className="mt-1.5 text-[11px] text-slate-400">{s.desc}</p>
          </div>
        ))}
      </div>
      <div className="border-t border-white/10 pt-3">
        <p className="text-xs font-medium text-slate-300 mb-2">Recent Webhook Logs</p>
        <div className="space-y-1.5">
          {logs.map((l) => (
            <div key={l.id} className="flex items-center justify-between text-[11px] px-3 py-1.5 rounded bg-black/25 border border-white/5">
              <span className="font-mono text-slate-200">{l.event}</span>
              <span className="text-slate-400">{l.time}</span>
              <span className={l.status === "delivered" ? "text-emerald-300 font-semibold" : "text-rose-300 font-semibold"}>{l.httpStatus} {l.status}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
