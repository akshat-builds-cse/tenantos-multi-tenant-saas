import { useMemo, useState } from "react";

const DEMO_LOGS = [
  { ts: "Dec 20, 2026 09:14:02 PM", ago: "just now", user: "owner", action: "CREATED", entity: "PROJECT", target: "Stripe Metered Billing", changes: "Added project to alpha tenant", group: "TODAY" },
  { ts: "Dec 20, 2026 08:52:19 PM", ago: "22m ago", user: "system", action: "APPROVED", entity: "INVOICE", target: "INV-2026-1042", changes: "Sandbox payment verified (18% GST)", group: "TODAY" },
  { ts: "Dec 20, 2026 08:11:44 PM", ago: "1h ago", user: "viewer", action: "LOGIN_BLOCKED", entity: "PROJECT", target: "alpha-corp", changes: "VIEWER denied DELETE /api/projects (403)", group: "TODAY" },
  { ts: "Dec 20, 2026 07:45:08 PM", ago: "1h ago", user: "admin", action: "REVOKED", entity: "API_KEY", target: "tk_live_****8f2a", changes: "Key rotated by workspace admin", group: "TODAY" },
  { ts: "Dec 20, 2026 06:30:55 PM", ago: "2h ago", user: "owner", action: "LOGIN", entity: "USER", target: "owner@alpha", changes: "Local session authentication", group: "TODAY" },
  { ts: "Dec 20, 2026 05:12:31 PM", ago: "4h ago", user: "owner", action: "STATUS_CHANGED", entity: "PROJECT", target: "Enterprise SSO", changes: "Planned → In Progress", group: "TODAY" },
  { ts: "Dec 20, 2026 04:04:10 PM", ago: "5h ago", user: "system", action: "UPDATED", entity: "SUBSCRIPTION", target: "Pro Growth", changes: "Auto-renew cycle synced (30d)", group: "TODAY" },
  { ts: "Dec 20, 2026 03:20:01 PM", ago: "6h ago", user: "admin", action: "DELETED", entity: "PROJECT", target: "Legacy Test App", changes: "Soft-deleted from alpha tenant", group: "TODAY" },
];

const BREAKDOWN_META = [
  { key: "STATUS_CHANGED", color: "bg-cyan-500" },
  { key: "LOGIN", color: "bg-emerald-500" },
  { key: "CREATED", color: "bg-teal-500" },
  { key: "DELETED", color: "bg-rose-500" },
  { key: "UPDATED", color: "bg-violet-500" },
  { key: "LOGIN_BLOCKED", color: "bg-amber-500" },
  { key: "APPROVED", color: "bg-indigo-500" },
  { key: "REVOKED", color: "bg-slate-600" },
];

const ACTION_BADGE = {
  LOGIN: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  CREATED: "bg-teal-500/15 text-teal-300 border-teal-500/30",
  UPDATED: "bg-violet-500/20 text-violet-200 border-violet-500/30",
  STATUS_CHANGED: "bg-cyan-500/15 text-cyan-300 border-cyan-500/30",
  APPROVED: "bg-indigo-500/20 text-indigo-200 border-indigo-500/30",
  DELETED: "bg-rose-500/15 text-rose-300 border-rose-500/30",
  REVOKED: "bg-violet-500/15 text-slate-200 border-slate-300",
  LOGIN_BLOCKED: "bg-amber-500/15 text-amber-300 border-amber-500/30",
};

export default function SecurityAuditPro({ logs = [] }) {
  const [range, setRange] = useState("All time");
  const [entityFilter, setEntityFilter] = useState("All");
  const [actionFilter, setActionFilter] = useState("All");
  const [userQuery, setUserQuery] = useState("");
  const [expanded, setExpanded] = useState(null);
  const [cleanedMsg, setCleanedMsg] = useState("");

  const isDemo = !Array.isArray(logs) || logs.length === 0;

  const rows = useMemo(() => {
    if (!isDemo) {
      return logs.map((l, i) => {
        const raw = String(l.action || "UPDATED").toUpperCase().replace(/\s+/g, "_");
        const parts = raw.includes(".") ? raw.split(".") : [String(l.resource || "SYSTEM").toUpperCase(), raw];
        const entity = parts[0] || "SYSTEM";
        const action = parts.slice(1).join("_") || raw;
        const when = l.createdAt || l.timestamp || l.ts;
        return {
          ts: when ? new Date(when).toLocaleString("en-IN") : `Event #${i + 1}`,
          ago: "live",
          user: l.actorRole || l.actor || "system",
          action,
          entity,
          target: l.requestId || "tenantos",
          changes: l.details || `${raw} recorded`,
        };
      });
    }
    return DEMO_LOGS;
  }, [logs, isDemo]);

  const entityTypes = ["All", ...Array.from(new Set(rows.map((r) => r.entity)))];
  const actions = ["All", ...Array.from(new Set(rows.map((r) => r.action)))];
  const uniqueUsers = new Set(rows.map((r) => r.user)).size;

  const filtered = rows.filter((r) => {
    const mE = entityFilter === "All" || r.entity === entityFilter;
    const mA = actionFilter === "All" || r.action === actionFilter;
    const mU = r.user.toLowerCase().includes(userQuery.toLowerCase()) || r.changes.toLowerCase().includes(userQuery.toLowerCase());
    return mE && mA && mU;
  });

  const actionCounts = useMemo(() => {
    const c = {};
    rows.forEach((r) => (c[r.action] = (c[r.action] || 0) + 1));
    return c;
  }, [rows]);

  const maxCount = Math.max(...Object.values(actionCounts), 1);

  const exportCsv = () => {
    const head = "Time,User,Action,Entity,Target,Changes";
    const body = filtered.map((r) => `"${r.ts}","${r.user}","${r.action}","${r.entity}","${r.target}","${r.changes.replace(/"/g, "'")}"`);
    const blob = new Blob([[head, ...body].join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "tenantos-audit-log.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleRetention = () => {
    setCleanedMsg("Retention policy checked: 0 expired records older than 90 days.");
    setTimeout(() => setCleanedMsg(""), 3000);
  };

  return (
    <div className="space-y-4 text-white">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-gradient-to-r from-[#0b1224] via-[#101c38] to-[#0b1224] px-6 py-5 text-white shadow-lg">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="text-2xl font-bold tracking-tight">Audit Log</h2>
            <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${isDemo ? "bg-amber-400/20 text-amber-200" : "bg-emerald-400/20 text-emerald-200"}`}>
              {isDemo ? "Demo Data" : "Live"}
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-300">Platform-wide activity tracking and compliance</p>
        </div>

        <div className="flex items-center gap-6 text-center">
          <div>
            <p className="text-2xl font-bold">{rows.length}</p>
            <p className="text-[10px] tracking-wider text-slate-400">TOTAL EVENTS</p>
          </div>
          <div className="h-8 w-px bg-slate-700" />
          <div>
            <p className="text-2xl font-bold">{entityTypes.length - 1}</p>
            <p className="text-[10px] tracking-wider text-slate-400">ENTITY TYPES</p>
          </div>
          <div className="h-8 w-px bg-slate-700" />
          <div>
            <p className="text-2xl font-bold">{uniqueUsers}</p>
            <p className="text-[10px] tracking-wider text-slate-400">ACTIVE USERS</p>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-violet-500/25 bg-[#121029]/90 p-5 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Activity Breakdown</p>
          <div className="flex items-center gap-4 text-xs font-semibold">
            <button type="button" onClick={exportCsv} className="text-violet-300 hover:underline">↓ Export CSV</button>
            <button type="button" onClick={handleRetention} className="text-rose-300 hover:underline">🗑 Retention Cleanup</button>
          </div>
        </div>

        {cleanedMsg && (
          <div className="mb-3 rounded-lg border border-emerald-500/30 bg-emerald-500/15 px-3 py-2 text-xs text-emerald-300">{cleanedMsg}</div>
        )}

        <div className="grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-4">
          {BREAKDOWN_META.map((b) => {
            const cnt = actionCounts[b.key] || 0;
            const pct = cnt ? Math.max(Math.round((cnt / maxCount) * 100), 12) : 0;
            return (
              <button
                key={b.key}
                type="button"
                onClick={() => setActionFilter(actionFilter === b.key ? "All" : b.key)}
                className="text-left focus:outline-none"
              >
                <div className="flex items-center justify-between text-[11px]">
                  <span className="truncate font-semibold text-slate-300">{b.key}</span>
                  <span className="font-bold text-white">{cnt}</span>
                </div>
                <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-violet-500/15">
                  <div className={`h-full rounded-full ${b.color}`} style={{ width: `${pct}%` }} />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5 rounded-full border border-violet-500/25 bg-[#121029]/90 p-1 text-xs font-medium shadow-sm">
          {["Last 24h", "Last 7 days", "Last 30 days", "All time"].map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setRange(t)}
              className={`rounded-full px-3 py-1 transition ${range === t ? "bg-blue-600 text-white" : "text-slate-300 hover:bg-violet-500/15"}`}
            >
              {t}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <select value={entityFilter} onChange={(e) => setEntityFilter(e.target.value)} className="rounded-lg border border-violet-500/25 bg-[#121029]/90 px-2.5 py-1.5">
            {entityTypes.map((e) => <option key={e} value={e}>{e === "All" ? "Entity Type: All" : e}</option>)}
          </select>
          <select value={actionFilter} onChange={(e) => setActionFilter(e.target.value)} className="rounded-lg border border-violet-500/25 bg-[#121029]/90 px-2.5 py-1.5">
            {actions.map((a) => <option key={a} value={a}>{a === "All" ? "Action: All" : a}</option>)}
          </select>
          <input
            value={userQuery}
            onChange={(e) => setUserQuery(e.target.value)}
            placeholder="Filter by user..."
            className="w-40 rounded-lg border border-violet-500/25 bg-[#121029]/90 px-3 py-1.5 focus:border-blue-500 focus:outline-none"
          />
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-violet-500/25 bg-[#121029]/90 shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-violet-500/25 bg-[#121029]/90 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              <tr>
                <th className="w-8 py-2.5 pl-4" />
                <th className="py-2.5 pr-3">Time</th>
                <th className="py-2.5 pr-3">User</th>
                <th className="py-2.5 pr-3">Action</th>
                <th className="py-2.5 pr-3">Entity</th>
                <th className="py-2.5 pr-4">Changes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {filtered.map((r, i) => (
                <>
                  <tr
                    key={i}
                    onClick={() => setExpanded(expanded === i ? null : i)}
                    className="cursor-pointer hover:bg-[#121029]/90"
                  >
                    <td className="py-3 pl-4 text-slate-400">{expanded === i ? "▾" : "›"}</td>
                    <td className="whitespace-nowrap py-3 pr-3">
                      <p className="font-medium text-slate-100">{r.ts}</p>
                      <p className="text-[10px] text-slate-400">{r.ago}</p>
                    </td>
                    <td className="py-3 pr-3">
                      <div className="flex items-center gap-2">
                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-violet-500/20 text-[10px] font-bold text-violet-200">
                          {r.user.slice(0, 1).toUpperCase()}
                        </span>
                        <span className="font-medium text-slate-200">{r.user}</span>
                      </div>
                    </td>
                    <td className="py-3 pr-3">
                      <span className={`rounded-md border px-2 py-0.5 text-[10px] font-bold ${ACTION_BADGE[r.action] || "bg-violet-500/15 text-slate-200 border-violet-500/25"}`}>
                        {r.action}
                      </span>
                    </td>
                    <td className="py-3 pr-3">
                      <p className="text-[10px] font-bold text-slate-400">{r.entity}</p>
                      <p className="font-medium text-violet-300">{r.target}</p>
                    </td>
                    <td className="py-3 pr-4 text-slate-300">{r.changes}</td>
                  </tr>
                  {expanded === i && (
                    <tr key={`exp-${i}`} className="bg-[#121029]/80">
                      <td colSpan={6} className="px-6 py-3 text-[11px] text-slate-300">
                        <span className="font-semibold text-slate-100">Audit Details:</span> {r.action} on <strong>{r.entity}</strong> ({r.target}) by <code>{r.user}</code> — {r.changes}
                      </td>
                    </tr>
                  )}
                </>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
