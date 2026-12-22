import { useMemo, useState } from "react";

const DEMO_PROJECTS = [
  { id: "p1", name: "Enterprise SSO Onboarding", desc: "SAML 2.0 & domain verification flow for B2B workspaces", status: "In Progress", priority: "High", done: 18, total: 24, due: "Dec 30, 2026", pinned: true, team: ["AM", "RK", "NS"] },
  { id: "p2", name: "Stripe Metered Billing Sync", desc: "Idempotent usage aggregation & webhook signature verifier", status: "In Progress", priority: "High", done: 23, total: 30, due: "Dec 25, 2026", pinned: true, team: ["AM", "PS"] },
  { id: "p3", name: "Tenant Isolation Audit", desc: "Cross-tenant DB & RBAC penetration test checklist", status: "Pending", priority: "High", done: 6, total: 20, due: "Jan 04, 2027", pinned: false, team: ["VK", "AM"] },
  { id: "p4", name: "SOC2 Audit Trail Export", desc: "Immutable per-tenant activity logs with X-Request-Id tracing", status: "Completed", priority: "Medium", done: 25, total: 25, due: "Dec 18, 2026", pinned: false, team: ["AM", "RK", "AD"] },
  { id: "p5", name: "Zero-Trust API Gateway", desc: "Subdomain & JWT isolation layer across MongoDB clusters", status: "Planning", priority: "Medium", done: 3, total: 20, due: "Jan 10, 2027", pinned: false, team: ["NS", "PS"] },
  { id: "p6", name: "GST Invoice Engine", desc: "Automated CGST/SGST vs IGST calculation & PDF export", status: "Completed", priority: "Low", done: 16, total: 16, due: "Dec 15, 2026", pinned: false, team: ["AM", "AD"] },
];

const TABS = ["All", "Pending", "Planning", "In Progress", "Completed", "Pinned"];

const STATUS_STYLE = {
  "In Progress": "bg-emerald-50 text-emerald-700 border-emerald-200",
  Pending: "bg-amber-50 text-amber-700 border-amber-200",
  Completed: "bg-orange-50 text-orange-700 border-orange-200",
  Planning: "bg-slate-100 text-slate-600 border-slate-200",
};

const BAR_COLOR = {
  "In Progress": "bg-emerald-600",
  Pending: "bg-amber-500",
  Completed: "bg-orange-500",
  Planning: "bg-slate-500",
};

const PRIO_STYLE = {
  High: "bg-rose-50 text-rose-600",
  Medium: "bg-emerald-50 text-emerald-700",
  Low: "bg-slate-100 text-slate-600",
};

function SegmentedBar({ pct, status }) {
  const filled = Math.round((pct / 100) * 16);
  const color = BAR_COLOR[status] || "bg-indigo-600";
  return (
    <div className="flex gap-1">
      {Array.from({ length: 16 }).map((_, i) => (
        <span
          key={i}
          className={`h-3 flex-1 rounded-[2px] ${i < filled ? color : "bg-slate-100"}`}
        />
      ))}
    </div>
  );
}

export default function ProjectsBoardModern({
  initialProjects = DEMO_PROJECTS,
  role = "owner",
  isDemo = true,
  onDelete,
  onCreate,
}) {
  const isViewer = String(role).toLowerCase() === "viewer";
  const [projects, setProjects] = useState(initialProjects);
  const [tab, setTab] = useState("All");
  const [view, setView] = useState("card");
  const [query, setQuery] = useState("");
  const [prioFilter, setPrioFilter] = useState("All");
  const [showNew, setShowNew] = useState(false);
  const [form, setForm] = useState({ name: "", desc: "", status: "Planning", priority: "Medium", due: "Jan 15, 2027" });

  const counts = useMemo(() => {
    const c = { All: projects.length, Pinned: projects.filter((p) => p.pinned).length };
    ["Pending", "Planning", "In Progress", "Completed"].forEach((s) => {
      c[s] = projects.filter((p) => p.status === s).length;
    });
    return c;
  }, [projects]);

  const filtered = useMemo(() => {
    return projects.filter((p) => {
      const matchTab = tab === "All" ? true : tab === "Pinned" ? p.pinned : p.status === tab;
      const matchQ = p.name.toLowerCase().includes(query.toLowerCase()) || p.desc.toLowerCase().includes(query.toLowerCase());
      const matchP = prioFilter === "All" || p.priority === prioFilter;
      return matchTab && matchQ && matchP;
    });
  }, [projects, tab, query, prioFilter]);

  const togglePin = (id) => {
    setProjects((prev) => prev.map((p) => (p.id === id ? { ...p, pinned: !p.pinned } : p)));
  };

  const handleDelete = (id) => {
    if (isViewer) return;
    setProjects((prev) => prev.filter((p) => p.id !== id));
    onDelete?.(id);
  };

  const handleCreate = (e) => {
    e.preventDefault();
    if (isViewer || !form.name.trim()) return;
    const item = {
      id: `p_${Date.now()}`,
      name: form.name.trim(),
      desc: form.desc.trim() || "New isolated tenant project workspace",
      status: form.status,
      priority: form.priority,
      done: 0,
      total: 10,
      due: form.due,
      pinned: false,
      team: ["AM"],
    };
    setProjects((prev) => [item, ...prev]);
    onCreate?.(item);
    setForm({ name: "", desc: "", status: "Planning", priority: "Medium", due: "Jan 15, 2027" });
    setShowNew(false);
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 text-slate-900 shadow-sm">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <h2 className="text-xl font-bold tracking-tight">Projects</h2>
          {isDemo && (
            <span className="rounded-full border border-amber-300 bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-800">
              Demo Data
            </span>
          )}
          {isViewer && (
            <span className="rounded-full border border-slate-200 bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
              Read-Only (Viewer)
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <div className="flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs font-semibold">
            {["card", "list"].map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setView(v)}
                className={`rounded-md px-3 py-1.5 capitalize transition ${view === v ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-800"}`}
              >
                {v}
              </button>
            ))}
          </div>
          {!isViewer && (
            <button
              type="button"
              onClick={() => setShowNew((v) => !v)}
              className="rounded-lg bg-orange-500 px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-orange-600"
            >
              + New Project
            </button>
          )}
        </div>
      </div>

      {!isViewer && showNew && (
        <form onSubmit={handleCreate} className="mb-4 grid grid-cols-1 gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 md:grid-cols-5">
          <input
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Project name *"
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs focus:border-orange-400 focus:outline-none md:col-span-2"
          />
          <input
            value={form.desc}
            onChange={(e) => setForm({ ...form, desc: e.target.value })}
            placeholder="Short description"
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs focus:border-orange-400 focus:outline-none"
          />
          <select
            value={form.priority}
            onChange={(e) => setForm({ ...form, priority: e.target.value })}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
          >
            {["High", "Medium", "Low"].map((p) => (
              <option key={p}>{p}</option>
            ))}
          </select>
          <button type="submit" className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800">
            Create
          </button>
        </form>
      )}

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-2">
        <div className="flex flex-wrap items-center gap-4 text-xs font-medium">
          {TABS.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className={`flex items-center gap-1.5 border-b-2 pb-2 -mb-[9px] transition ${tab === t ? "border-slate-900 text-slate-900 font-semibold" : "border-transparent text-slate-500 hover:text-slate-800"}`}
            >
              <span>{t === "Pinned" ? "📌 Pinned" : t}</span>
              <span className="rounded-full bg-slate-100 px-1.5 py-0.5 text-[10px] text-slate-600">{counts[t] || 0}</span>
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Project..."
            className="w-44 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs focus:border-slate-400 focus:outline-none"
          />
          <select
            value={prioFilter}
            onChange={(e) => setPrioFilter(e.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700"
          >
            <option value="All">Filter: All</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <p className="rounded-xl border border-dashed border-slate-200 p-8 text-center text-xs text-slate-500">
          Is filter ke liye koi project nahi mila.
        </p>
      ) : view === "card" ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((p) => {
            const pct = p.total ? Math.round((p.done / p.total) * 100) : 0;
            return (
              <div key={p.id} className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 transition hover:border-slate-300 hover:shadow-sm">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-bold text-slate-900">{p.name}</h3>
                      <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${STATUS_STYLE[p.status]}`}>
                        {p.status}
                      </span>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => togglePin(p.id)}
                        title={p.pinned ? "Unpin" : "Pin"}
                        className={`text-xs ${p.pinned ? "opacity-100" : "opacity-30 hover:opacity-80"}`}
                      >
                        📌
                      </button>
                      {!isViewer && (
                        <button
                          type="button"
                          onClick={() => handleDelete(p.id)}
                          title="Delete"
                          className="rounded px-1.5 py-0.5 text-[11px] font-semibold text-rose-500 hover:bg-rose-50"
                        >
                          ✕
                        </button>
                      )}
                    </div>
                  </div>
                  <p className="mt-1.5 line-clamp-1 text-xs text-slate-500">{p.desc}</p>

                  <div className="mt-4 mb-1.5 flex items-center justify-between text-[11px]">
                    <span className="text-slate-500"><strong className="text-slate-800">{p.done}</strong> / {p.total} tasks</span>
                    <span className="font-bold text-slate-800">{pct}%</span>
                  </div>
                  <SegmentedBar pct={pct} status={p.status} />
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-[11px]">
                  <div className="flex items-center gap-2">
                    <span className={`rounded-md px-2 py-0.5 font-semibold ${PRIO_STYLE[p.priority]}`}>{p.priority}</span>
                    <span className="text-slate-400">•</span>
                    <span className="text-slate-500">{p.due}</span>
                  </div>
                  <div className="flex -space-x-1.5">
                    {p.team.map((m, i) => (
                      <span key={i} className="flex h-6 w-6 items-center justify-center rounded-full border-2 border-white bg-slate-800 text-[9px] font-bold text-white">
                        {m}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 text-[11px] uppercase text-slate-500">
              <tr>
                <th className="py-2 pr-3">Project</th>
                <th className="py-2 pr-3">Status</th>
                <th className="py-2 pr-3">Progress</th>
                <th className="py-2 pr-3">Priority</th>
                <th className="py-2 pr-3">Due</th>
                {!isViewer && <th className="py-2 text-right">Action</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((p) => {
                const pct = p.total ? Math.round((p.done / p.total) * 100) : 0;
                return (
                  <tr key={p.id} className="hover:bg-slate-50">
                    <td className="py-2.5 pr-3 font-semibold text-slate-900">{p.pinned ? "📌 " : ""}{p.name}</td>
                    <td className="py-2.5 pr-3">
                      <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${STATUS_STYLE[p.status]}`}>{p.status}</span>
                    </td>
                    <td className="w-40 py-2.5 pr-3">
                      <div className="flex items-center gap-2">
                        <div className="flex-1"><SegmentedBar pct={pct} status={p.status} /></div>
                        <span className="w-8 text-right font-mono text-[10px] text-slate-600">{pct}%</span>
                      </div>
                    </td>
                    <td className="py-2.5 pr-3">
                      <span className={`rounded-md px-2 py-0.5 text-[10px] font-semibold ${PRIO_STYLE[p.priority]}`}>{p.priority}</span>
                    </td>
                    <td className="py-2.5 pr-3 text-slate-500">{p.due}</td>
                    {!isViewer && (
                      <td className="py-2.5 text-right">
                        <button type="button" onClick={() => handleDelete(p.id)} className="rounded px-2 py-0.5 text-[11px] font-semibold text-rose-600 hover:bg-rose-50">
                          Delete
                        </button>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
