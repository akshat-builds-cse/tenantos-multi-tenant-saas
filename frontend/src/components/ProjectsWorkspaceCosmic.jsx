import { useEffect, useMemo, useState } from "react";

const DEMO_PROJECTS = [
  { id: "p1", owner: "Akshat M.", handle: "@akshat", name: "Enterprise SSO Onboarding", desc: "SAML 2.0 & domain verification", due: "Dec 30", priority: "High", status: "Active", pct: 75 },
  { id: "p2", owner: "Workspace Admin", handle: "@admin", name: "Stripe Metered Billing Sync", desc: "Webhook HMAC & idempotency", due: "Dec 25", priority: "High", status: "Active", pct: 80 },
  { id: "p3", owner: "Core Dev", handle: "@dev", name: "SOC2 Audit Trail Export", desc: "Immutable CSV & tracing", due: "Dec 18", priority: "Medium", status: "Completed", pct: 100 },
  { id: "p4", owner: "Security Ops", handle: "@sec", name: "Zero-Trust API Gateway", desc: "DB-per-tenant isolation", due: "Jan 10", priority: "High", status: "Priority", pct: 35 },
];

const INIT_TASKS = [
  { id: "t1", title: "Week 2 Write-up", date: "Dec 24", done: 3, total: 4, sub: "Infotact Mid Review eligibility" },
  { id: "t2", title: "Stripe Webhook Test", date: "Dec 25", done: 1, total: 2, sub: "HMAC-SHA256 replay verification" },
  { id: "t3", title: "GST Invoice Export", date: "Dec 27", done: 4, total: 5, sub: "CGST/SGST vs IGST check" },
];

function Dots({ count = 4 }) {
  return (
    <div className="flex gap-1">
      {[0, 1, 2, 3, 4].map((i) => (
        <span key={i} className={`h-1.5 w-1.5 rounded-full ${i < count ? "bg-emerald-400" : "bg-white/20"}`} />
      ))}
    </div>
  );
}

export default function ProjectsWorkspaceCosmic({ initialProjects = [], role = "owner", tenantId = "alpha", onCreate, onDelete, onStatusChange }) {
  const isViewer = String(role).toLowerCase() === "viewer";
  const isLive = Array.isArray(initialProjects) && initialProjects.length > 0;

  const [localList, setLocalList] = useState(
    isLive
      ? initialProjects.map((p) => ({
          id: p.id,
          owner: "Tenant Owner",
          handle: `@${tenantId}`,
          name: p.name,
          desc: p.description || "Isolated tenant project",
          due: p.dueDate ? String(p.dueDate).slice(0, 10) : "Upcoming",
          priority: p.priority ? p.priority[0].toUpperCase() + p.priority.slice(1) : "Medium",
          status: p.status === "done" ? "Completed" : p.status === "in_progress" ? "Active" : "Priority",
          pct: p.status === "done" ? 100 : p.status === "in_progress" ? 65 : 25,
        }))
      : DEMO_PROJECTS
  );

  useEffect(() => {
    if (Array.isArray(initialProjects) && initialProjects.length > 0) {
      setLocalList(initialProjects.map((p) => ({
        id: p.id,
        owner: "Tenant Owner",
        handle: `@${tenantId}`,
        name: p.name,
        desc: p.description || "Isolated tenant project",
        due: p.dueDate ? String(p.dueDate).slice(0, 10) : "Upcoming",
        priority: p.priority ? p.priority[0].toUpperCase() + p.priority.slice(1) : "Medium",
        status: p.status === "done" ? "Completed" : p.status === "in_progress" ? "Active" : "Priority",
        pct: p.status === "done" ? 100 : p.status === "in_progress" ? 65 : 25,
      })));
    }
  }, [initialProjects, tenantId]);

  const [tasks, setTasks] = useState(INIT_TASKS);
  const [tab, setTab] = useState("All");
  const [slider, setSlider] = useState(56);
  const [showAdd, setShowAdd] = useState(false);
  const [newName, setNewName] = useState("");
  const [newPrio, setNewPrio] = useState("High");
  const [aiInput, setAiInput] = useState("");
  const [aiReply, setAiReply] = useState("Click a quick action or ask about this workspace.");
  const [analyzing, setAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState(null);

  const filtered = useMemo(
    () => (tab === "All" ? localList : localList.filter((p) => p.status === tab)),
    [localList, tab]
  );

  const completed = localList.filter((p) => p.status === "Completed").length;
  const activeCount = localList.filter((p) => p.status === "Active").length;
  const highCount = localList.filter((p) => p.priority === "High").length;
  const completionPct = localList.length ? Math.round((completed / localList.length) * 100) : 0;

  const runAnalysis = async () => {
    setAnalyzing(true);
    await new Promise((r) => setTimeout(r, 450));
    const projectedGrowth = 12 + completed * 4 + activeCount * 3;
    const estMrr = Math.max(180, localList.length * 65 + completed * 40);
    const estProj = Math.round(estMrr * (1 + projectedGrowth / 100));
    const targetSlider = Math.min(100, 48 + projectedGrowth);
    setSlider(targetSlider);
    setAnalysis({
      growth: `+${projectedGrowth}%`,
      mrr: `$${estMrr}`,
      proj: `$${estProj}`,
      risk: completionPct >= 50 ? "Low" : "Moderate",
    });
    setAnalyzing(false);
  };

  const cycleProjectProgress = async (id) => {
    if (isViewer) return;
    const cur = localList.find((p) => p.id === id);
    if (onStatusChange && cur) {
      const nextApi = cur.status === "Priority" ? "in_progress" : cur.status === "Active" ? "done" : "planned";
      await onStatusChange(id, nextApi);
      return;
    }
    setLocalList((prev) =>
      prev.map((p) => {
        if (p.id !== id) return p;
        if (p.status === "Priority") return { ...p, status: "Active", pct: 65 };
        if (p.status === "Active") return { ...p, status: "Completed", pct: 100 };
        return { ...p, status: "Priority", pct: 25 };
      })
    );
  };

  const bumpTask = (id) => {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id !== id) return t;
        const next = t.done >= t.total ? 0 : t.done + 1;
        return { ...t, done: next };
      })
    );
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    if (isViewer || !newName.trim()) return;
    if (onCreate) {
      await onCreate({ name: newName.trim(), description: "Created from Cosmic Workspace", priority: newPrio.toLowerCase(), status: "planned" });
      setNewName("");
      setShowAdd(false);
      return;
    }
    setLocalList((prev) => [
      {
        id: `p_${Date.now()}`,
        owner: "Akshat M.",
        handle: `@${tenantId}`,
        name: newName.trim(),
        desc: "New isolated workspace project",
        due: "Jan 05",
        priority: newPrio,
        status: "Priority",
        pct: 25,
      },
      ...prev,
    ]);
    setNewName("");
    setShowAdd(false);
  };

  const handleDelete = async (id) => {
    if (isViewer) return;
    if (onDelete) {
      await onDelete(id);
      return;
    }
    setLocalList((prev) => prev.filter((p) => p.id !== id));
  };

  const askAi = (q) => {
    const text = (q || aiInput).trim().toLowerCase();
    if (!text) return;
    if (text.includes("audit")) {
      setAiReply(`Tenant "${tenantId}": ${localList.length} projects tracked, ${highCount} high-priority. Security Audit Log is live.`);
    } else if (text.includes("quota")) {
      setAiReply(`Quota check OK — ${activeCount} active sprints running well within plan limits.`);
    } else if (text.includes("billing")) {
      setAiReply(`Estimated MRR: ${analysis ? analysis.mrr : `$${Math.max(180, localList.length * 65)}`} • Projected: ${analysis ? analysis.proj : "Click Run Analysis"} (Sandbox).`);
    } else if (text.includes("rbac")) {
      setAiReply(`Active role: ${String(role).toUpperCase()}. ${isViewer ? "Read-only mode active (Create/Delete hidden)." : "Full project management enabled."}`);
    } else {
      setAiReply(`Summary for "${tenantId}": ${localList.length} total, ${activeCount} active, ${completed} completed (${completionPct}%).`);
    }
    setAiInput("");
  };

  return (
    <div className="rounded-3xl border border-violet-500/20 bg-[radial-gradient(circle_at_top_left,#1e1445_0%,#0b081b_48%,#070512_100%)] p-5 text-slate-100 shadow-2xl">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <h2 className="text-lg font-bold tracking-tight text-white">Projects Workspace</h2>
          <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${isLive ? "bg-emerald-500/20 text-emerald-300" : "bg-amber-400/20 text-amber-200"}`}>
            {isLive ? "Live Sync" : "Demo Data"}
          </span>
          {isViewer && (
            <span className="rounded-full border border-slate-600 bg-slate-800/70 px-2.5 py-0.5 text-[10px] font-semibold text-slate-300">
              Read-Only (Viewer)
            </span>
          )}
        </div>
        {!isViewer && (
          <button
            type="button"
            onClick={() => setShowAdd((v) => !v)}
            className="rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-500 px-4 py-1.5 text-xs font-bold text-white shadow-lg shadow-violet-600/30 hover:opacity-95"
          >
            + New Project
          </button>
        )}
      </div>

      {!isViewer && showAdd && (
        <form onSubmit={handleAdd} className="mb-4 flex flex-wrap gap-2 rounded-2xl border border-violet-500/30 bg-[#14102d] p-3 text-xs">
          <input
            required
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Project name..."
            className="min-w-[180px] flex-1 rounded-xl border border-violet-500/30 bg-[#0b081c] px-3 py-2 text-white placeholder-slate-400 focus:border-violet-400 focus:outline-none"
          />
          <select value={newPrio} onChange={(e) => setNewPrio(e.target.value)} className="rounded-xl border border-violet-500/30 bg-[#0b081c] px-3 py-2 text-slate-200">
            <option>High</option>
            <option>Medium</option>
            <option>Low</option>
          </select>
          <button type="submit" className="rounded-xl bg-violet-600 px-4 py-2 font-bold text-white hover:bg-violet-500">
            Add
          </button>
        </form>
      )}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-8">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-violet-400/30 bg-gradient-to-br from-violet-700/80 via-indigo-900/90 to-[#140e33] p-4 shadow-lg shadow-violet-700/20">
              <p className="text-xs font-medium text-violet-100">Total Projects</p>
              <p className="mt-2 text-3xl font-bold text-white">{localList.length}</p>
              <div className="mt-2 flex items-center justify-between text-[10px] text-violet-200">
                <span>Tenant: {tenantId}</span>
                <Dots count={Math.min(5, localList.length)} />
              </div>
            </div>
            <div className="rounded-2xl border border-white/10 bg-[#121029]/90 p-4">
              <p className="text-xs font-medium text-slate-300">In Progress</p>
              <p className="mt-2 text-3xl font-bold text-white">{activeCount}</p>
              <div className="mt-2 flex items-center justify-between text-[10px] text-slate-400">
                <span>Active sprints</span>
                <Dots count={Math.min(5, activeCount + 1)} />
              </div>
            </div>
            <div className="rounded-2xl border border-white/10 bg-[#121029]/90 p-4">
              <p className="text-xs font-medium text-slate-300">Completion Rate</p>
              <p className="mt-2 text-3xl font-bold text-white">{completionPct}%</p>
              <div className="mt-2 flex items-center justify-between text-[10px] text-slate-400">
                <span>{completed} completed</span>
                <Dots count={Math.round(completionPct / 20)} />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <div className="rounded-2xl border border-white/10 bg-[#121029]/90 p-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-white">Revenue Analytics</h3>
                {analysis && <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-300">{analysis.growth}</span>}
              </div>
              <div className="mt-1.5 flex gap-3 text-[10px] text-slate-300">
                <span className="flex items-center gap-1"><span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />Actual</span>
                <span className="flex items-center gap-1"><span className="h-1.5 w-1.5 rounded-full bg-fuchsia-400" />Projected</span>
              </div>

              {analysis ? (
                <div className="mt-3 grid grid-cols-3 gap-2 rounded-xl border border-violet-500/25 bg-black/25 p-2.5 text-center text-[11px]">
                  <div><p className="text-[9px] text-slate-400">MRR</p><p className="font-bold text-white">{analysis.mrr}</p></div>
                  <div><p className="text-[9px] text-slate-400">Projected</p><p className="font-bold text-violet-300">{analysis.proj}</p></div>
                  <div><p className="text-[9px] text-slate-400">Risk</p><p className="font-bold text-emerald-300">{analysis.risk}</p></div>
                </div>
              ) : (
                <p className="mt-2 text-[11px] leading-relaxed text-slate-400">
                  Run forecast to compute live MRR projection and sync the 30-day chart.
                </p>
              )}

              <button
                type="button"
                disabled={analyzing}
                onClick={runAnalysis}
                className="mt-3.5 w-full rounded-full bg-gradient-to-r from-violet-600 to-indigo-500 py-2 text-xs font-bold text-white shadow-lg shadow-violet-600/25 transition hover:opacity-95 disabled:opacity-60"
              >
                {analyzing ? "Analyzing..." : analysis ? "Re-run Analysis" : "Run Analysis"}
              </button>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#121029]/90 p-4">
              <h3 className="text-sm font-bold text-white">Activity Last 30 Days</h3>
              <div className="my-3 flex h-16 items-end gap-1.5 border-b border-dashed border-violet-500/40 pb-1">
                {[35, 58, 42, 74, 52, 88, 66, 95, 60].map((h, i) => (
                  <div key={i} className="flex-1 rounded-t bg-violet-500/45 transition-all duration-300" style={{ height: `${Math.min(100, Math.round((h * slider) / 70))}%` }} />
                ))}
              </div>
              <input type="range" min="30" max="100" value={slider} onChange={(e) => setSlider(Number(e.target.value))} className="w-full accent-violet-500" />
              <div className="mt-1 flex justify-between text-xs font-bold">
                <span className="text-slate-300">${Math.round(slider * 3.2)}</span>
                <span className="text-violet-300">Proj: ${Math.round(slider * 3.7)}</span>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#121029]/90 p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-white">Manage Projects</h3>
                {!isViewer && <p className="text-[10px] text-slate-400">Tip: click any progress bar to cycle status</p>}
              </div>
              <div className="flex flex-wrap gap-1.5 text-[11px]">
                {["All", "Priority", "Active", "Completed"].map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTab(t)}
                    className={`rounded-full border px-3 py-1 font-semibold transition ${tab === t ? "border-violet-400 bg-violet-600/30 text-white" : "border-white/10 text-slate-400 hover:text-white"}`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-white/10 text-[10px] uppercase tracking-wider text-slate-400">
                  <tr>
                    <th className="py-2 pr-3">Owner</th>
                    <th className="py-2 pr-3">Project</th>
                    <th className="py-2 pr-3">Due</th>
                    <th className="py-2 pr-3">Progress</th>
                    <th className="py-2 pr-3">Priority</th>
                    {!isViewer && <th className="py-2 text-right">Action</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {filtered.map((p) => (
                    <tr key={p.id} className="hover:bg-white/5">
                      <td className="py-2.5 pr-3">
                        <p className="font-semibold text-white">{p.owner}</p>
                        <p className="text-[10px] text-slate-400">{p.handle}</p>
                      </td>
                      <td className="py-2.5 pr-3">
                        <p className="font-semibold text-slate-100">{p.name}</p>
                        <p className="text-[10px] text-slate-400">{p.desc}</p>
                      </td>
                      <td className="py-2.5 pr-3 text-slate-300">{p.due}</td>
                      <td className="w-32 py-2.5 pr-3">
                        <button
                          type="button"
                          onClick={() => cycleProjectProgress(p.id)}
                          disabled={isViewer}
                          title={isViewer ? "Read-only" : "Click to cycle status"}
                          className="w-full text-left disabled:cursor-default"
                        >
                          <div className="h-2 overflow-hidden rounded-full bg-white/10">
                            <div className="h-full rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-400 transition-all duration-300" style={{ width: `${p.pct}%` }} />
                          </div>
                          <span className="text-[9px] text-slate-400">{p.status} · {p.pct}%</span>
                        </button>
                      </td>
                      <td className="py-2.5 pr-3">
                        <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${p.priority === "High" ? "bg-rose-500/20 text-rose-300" : "bg-emerald-500/20 text-emerald-300"}`}>
                          {p.priority}
                        </span>
                      </td>
                      {!isViewer && (
                        <td className="py-2.5 text-right">
                          <button type="button" onClick={() => handleDelete(p.id)} className="rounded px-2 py-0.5 text-[10px] font-semibold text-rose-300 hover:bg-rose-500/20">
                            Delete
                          </button>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="space-y-4 lg:col-span-4">
          <div className="rounded-2xl border border-white/10 bg-[#121029]/90 p-4">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-bold text-white">Priority Tasks</h3>
              <span className="text-[10px] text-slate-400">Click to update</span>
            </div>
            <div className="space-y-3">
              {tasks.map((t) => {
                const full = t.done >= t.total;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => bumpTask(t.id)}
                    className="w-full rounded-xl border border-white/5 bg-white/5 p-3 text-left transition hover:border-violet-400/40 hover:bg-white/10"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className={`font-semibold ${full ? "text-emerald-300 line-through" : "text-white"}`}>{t.title}</span>
                      <span className={`text-[10px] font-bold ${full ? "text-emerald-300" : "text-violet-300"}`}>{full ? "Done ✓" : `${t.done}/${t.total}`}</span>
                    </div>
                    <p className="mt-1 text-[10px] text-slate-400">{t.sub} • {t.date}</p>
                    <div className="mt-2 h-1 overflow-hidden rounded-full bg-white/10">
                      <div className={`h-full rounded-full transition-all ${full ? "bg-emerald-400" : "bg-violet-400"}`} style={{ width: `${Math.round((t.done / t.total) * 100)}%` }} />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-2xl border border-violet-400/30 bg-gradient-to-br from-[#6d28d9] via-[#5b21b6] to-[#2e1065] p-4 text-center shadow-xl shadow-violet-900/40">
            <p className="text-xs text-violet-100">Hi, Akshat</p>
            <h3 className="text-lg font-bold text-white">How can I help you?</h3>

            <div className="mt-3 grid grid-cols-2 gap-2 text-[11px]">
              {["Audit Summary", "Quota Check", "Billing Helper", "RBAC Guide"].map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => askAi(k)}
                  className="rounded-xl border border-white/15 bg-white/10 p-2.5 font-semibold text-white backdrop-blur transition hover:bg-white/20"
                >
                  {k}
                </button>
              ))}
            </div>

            <div className="mt-3 rounded-xl bg-black/25 p-2.5 text-left text-[11px] leading-snug text-violet-100">
              {aiReply}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                askAi();
              }}
              className="mt-3 flex gap-1.5 rounded-full border border-white/20 bg-black/25 p-1"
            >
              <input
                value={aiInput}
                onChange={(e) => setAiInput(e.target.value)}
                placeholder="Ask something..."
                className="flex-1 bg-transparent px-3 text-xs text-white placeholder-violet-200/70 focus:outline-none"
              />
              <button type="submit" className="rounded-full bg-violet-400 px-3 py-1 text-xs font-bold text-slate-950 hover:bg-white">
                →
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
