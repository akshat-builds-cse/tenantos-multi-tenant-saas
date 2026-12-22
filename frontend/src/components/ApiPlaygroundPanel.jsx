import React, { useState } from "react";
const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000";
const PRESETS = [
  { method: "GET", path: "/api/health", body: "" },
  { method: "GET", path: "/api/metrics", body: "" },
  { method: "GET", path: "/api/public/plans", body: "" },
  { method: "GET", path: "/api/public/fx", body: "" },
  { method: "GET", path: "/api/integrations/health", body: "" },
  { method: "POST", path: "/api/billing/assistant", body: '{"query":"Is month revenue kitna hai?"}' },
  { method: "POST", path: "/api/public/coupons/validate", body: '{"code":"TENANT20","amount":276}' },
];
export default function ApiPlaygroundPanel() {
  const [preset, setPreset] = useState(0);
  const [tenantId, setTenantId] = useState("alpha");
  const [body, setBody] = useState("");
  const [resp, setResp] = useState(null);
  const [busy, setBusy] = useState(false);
  const cur = PRESETS[preset];
  const pick = (idx) => { setPreset(idx); setBody(PRESETS[idx].body); setResp(null); };
  const send = async () => {
    setBusy(true);
    const t0 = performance.now();
    try {
      const r = await fetch(`${API_BASE}${cur.path}`, {
        method: cur.method,
        credentials: "include",
        headers: { "Content-Type": "application/json", "X-Tenant-Id": tenantId },
        body: cur.method === "POST" ? body : undefined,
      });
      const text = await r.text();
      let pretty = text;
      try { pretty = JSON.stringify(JSON.parse(text), null, 2); } catch {}
      setResp({ ok: r.ok, status: r.status, ms: Math.round(performance.now() - t0), body: pretty });
    } catch (err) {
      setResp({ ok: false, status: 0, ms: Math.round(performance.now() - t0), body: String(err.message || err) });
    } finally { setBusy(false); }
  };
  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.03] p-5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-base font-semibold text-white">Developer Integration API Playground</h3>
        <span className="text-[11px] font-mono text-slate-400">{API_BASE}</span>
      </div>
      <div className="flex flex-wrap gap-2 text-xs">
        <select value={preset} onChange={(e) => pick(Number(e.target.value))} className="flex-1 min-w-[220px] px-2.5 py-1.5 rounded-lg bg-black/40 border border-white/15 text-white font-mono">
          {PRESETS.map((p, i) => (<option key={p.path} value={i}>{p.method} {p.path}</option>))}
        </select>
        <input value={tenantId} onChange={(e) => setTenantId(e.target.value)} placeholder="X-Tenant-Id" className="w-28 px-2.5 py-1.5 rounded-lg bg-black/40 border border-white/15 text-white font-mono" />
        <button onClick={send} disabled={busy} className="px-4 py-1.5 rounded-lg font-semibold bg-emerald-500 hover:bg-emerald-400 text-slate-950 disabled:opacity-50">{busy ? "Sending..." : "Send"}</button>
      </div>
      {cur.method === "POST" && (
        <textarea rows={2} value={body} onChange={(e) => setBody(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-black/40 border border-white/15 text-xs font-mono text-cyan-200" />
      )}
      {resp && (
        <div className="space-y-1">
          <div className="text-[11px] flex gap-3"><span className={resp.ok ? "text-emerald-300 font-semibold" : "text-rose-300 font-semibold"}>HTTP {resp.status}</span><span className="text-slate-400">{resp.ms} ms</span></div>
          <pre className="max-h-48 overflow-auto p-3 rounded-lg bg-black/50 border border-white/10 text-[11px] text-slate-200 font-mono">{resp.body}</pre>
        </div>
      )}
    </div>
  );
}
