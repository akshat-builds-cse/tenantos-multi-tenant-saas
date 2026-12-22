import { useState } from "react";

const ENDPOINTS = [
  { id: "health", method: "GET", path: "/api/health", label: "System Health Probe", expect: 200, mock: { ok: true, service: "tenantos-api", uptime: "99.98%", mode: "sandbox" } },
  { id: "plans", method: "GET", path: "/api/public/plans", label: "Public Pricing Plans", expect: 200, mock: { plans: ["starter", "pro-growth", "enterprise"], currency: "INR/USD" } },
  { id: "projects", method: "GET", path: "/api/projects", label: "List Tenant Projects", expect: 200, mock: { tenant: "alpha", isolatedDb: "tenant_alpha", count: 4 } },
  { id: "create", method: "POST", path: "/api/projects", label: "Create Project (RBAC)", expect: 201, denyViewer: true, mock: { created: true, tenant: "alpha", idempotencyKey: "idem_demo_01" } },
  { id: "cross", method: "GET", path: "/api/projects?tenant=beta", label: "Cross-Tenant Access Test", expect: 403, mock: { error: "CROSS_TENANT_ACCESS_DENIED", status: 403, isolation: "enforced" } },
  { id: "del", method: "DELETE", path: "/api/projects/demo-1", label: "Delete Project (Viewer Block)", expect: 403, denyViewer: true, mock: { error: "PERMISSION_DENIED", requiredRole: "owner|admin" } },
];

const METHOD_CLS = {
  GET: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  POST: "bg-sky-500/15 text-sky-300 border-sky-500/30",
  DELETE: "bg-rose-500/15 text-rose-300 border-rose-500/30",
};

export default function ApiIsolationLabPro({ tenantId = "alpha", role = "owner" }) {
  const [selected, setSelected] = useState(ENDPOINTS[0]);
  const [running, setRunning] = useState(false);
  const [res, setRes] = useState({ status: 200, ms: 18, body: ENDPOINTS[0].mock });
  const [passed, setPassed] = useState(4);
  const [blocked, setBlocked] = useState(2);

  const runRequest = async () => {
    setRunning(true);
    const t0 = performance.now();
    await new Promise((r) => setTimeout(r, 180));
    const ms = Math.max(8, Math.round(performance.now() - t0));

    let status = selected.expect;
    let body = selected.mock;
    if (selected.denyViewer && String(role).toLowerCase() === "viewer") {
      status = 403;
      body = { error: "PERMISSION_DENIED", role, message: "Viewer role is strictly read-only." };
    } else if (selected.id === "cross") {
      status = 403;
      body = { error: "CROSS_TENANT_ACCESS_DENIED", activeTenant: tenantId, requestedTenant: "beta" };
    }

    setRes({ status, ms, body });
    if (status >= 400) setBlocked((b) => b + 1);
    else setPassed((p) => p + 1);
    setRunning(false);
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-800 bg-[#0d111d] text-slate-100 shadow-2xl">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-[#13192b] px-4 py-2.5 text-xs">
        <div className="flex items-center gap-2.5">
          <span className="font-bold text-white">API &amp; Isolation Lab</span>
          <span className="rounded-full border border-indigo-500/40 bg-indigo-500/10 px-2 py-0.5 text-[10px] font-semibold text-indigo-300">
            Tenant: {tenantId}
          </span>
          <span className="rounded-full border border-cyan-500/40 bg-cyan-500/10 px-2 py-0.5 text-[10px] font-semibold text-cyan-300">
            Role: {String(role).toUpperCase()}
          </span>
        </div>
        <span className="rounded-full border border-amber-500/40 bg-amber-500/10 px-2 py-0.5 text-[10px] font-semibold text-amber-300">
          Interactive Sandbox
        </span>
      </div>

      <div className="grid min-h-[380px] grid-cols-1 lg:grid-cols-12">
        <aside className="flex flex-col justify-between border-b border-slate-800 bg-[#101524] p-3 lg:col-span-4 lg:border-b-0 lg:border-r">
          <div>
            <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">TenantOS Endpoints</p>
            <div className="space-y-1">
              {ENDPOINTS.map((ep) => (
                <button
                  key={ep.id}
                  type="button"
                  onClick={() => {
                    setSelected(ep);
                    setRes({ status: ep.expect, ms: 0, body: ep.mock });
                  }}
                  className={`flex w-full items-center gap-2 rounded-lg border px-2.5 py-2 text-left text-xs transition ${selected.id === ep.id ? "border-indigo-500/60 bg-indigo-500/15" : "border-transparent hover:bg-slate-800/50"}`}
                >
                  <span className={`w-14 shrink-0 rounded border px-1.5 py-0.5 text-center font-mono text-[9px] font-bold ${METHOD_CLS[ep.method]}`}>
                    {ep.method}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-slate-100">{ep.label}</p>
                    <p className="truncate font-mono text-[10px] text-slate-400">{ep.path}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4 rounded-xl border border-slate-800 bg-[#0b101d] p-3 text-[11px]">
            <p className="mb-2 font-bold text-slate-300">Isolation Checks</p>
            <div className="flex items-center justify-between">
              <span className="text-emerald-300">✓ Passed: <strong>{passed}</strong></span>
              <span className="text-rose-300">🛡 Blocked: <strong>{blocked}</strong></span>
            </div>
          </div>
        </aside>

        <section className="flex flex-col p-4 lg:col-span-8">
          <div className="mb-4 flex flex-wrap items-center gap-2 rounded-xl border border-slate-700 bg-slate-950 p-1.5">
            <span className={`rounded-lg border px-2.5 py-1.5 font-mono text-xs font-bold ${METHOD_CLS[selected.method]}`}>
              {selected.method}
            </span>
            <code className="min-w-[160px] flex-1 truncate px-2 font-mono text-xs text-slate-200">
              {selected.path}
            </code>
            <button
              type="button"
              disabled={running}
              onClick={runRequest}
              className="rounded-lg bg-indigo-600 px-4 py-1.5 text-xs font-bold text-white hover:bg-indigo-500 disabled:opacity-60"
            >
              {running ? "Running..." : "▶ Run"}
            </button>
          </div>

          <div className="mb-3 flex flex-wrap items-center gap-2 text-[11px]">
            <span className="rounded-md bg-slate-800 px-2 py-1 font-mono text-slate-300">x-tenant-id: {tenantId}</span>
            <span className="rounded-md bg-slate-800 px-2 py-1 font-mono text-slate-300">x-demo-role: {role}</span>
            <span className="rounded-md bg-slate-800 px-2 py-1 font-mono text-slate-400">accept: application/json</span>
          </div>

          <div className="flex-1 rounded-xl border border-slate-800 bg-[#070a12] p-3">
            <div className="mb-2 flex items-center justify-between border-b border-slate-800 pb-2 text-xs">
              <span className="font-semibold text-slate-400">Response Body</span>
              <div className="flex items-center gap-2 font-mono text-[11px]">
                <span className={`rounded px-2 py-0.5 font-bold ${res.status >= 400 ? "bg-rose-500/20 text-rose-300" : "bg-emerald-500/20 text-emerald-300"}`}>
                  HTTP {res.status}
                </span>
                <span className="text-slate-400">{res.ms} ms</span>
              </div>
            </div>
            <pre className="overflow-auto font-mono text-xs leading-relaxed text-emerald-300">
{JSON.stringify(res.body, null, 2)}
            </pre>
          </div>
        </section>
      </div>
    </div>
  );
}
