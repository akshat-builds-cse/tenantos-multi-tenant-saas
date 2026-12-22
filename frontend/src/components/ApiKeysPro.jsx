import { useMemo, useState } from "react";

const DEMO_KEYS = [
  { id: "k1", name: "Production API", desc: "Primary tenant programmatic access", key: "tk_live_...9a4f", type: "Standard", status: "Active", rate: "1000/min", usage: "7,481", lastUsed: "2 mins ago", created: "Dec 12, 2026" },
  { id: "k2", name: "Billing Webhook Agent", desc: "Service key for Stripe sandbox sync", key: "tfs_svc_...gkh8", type: "Service", status: "Active", rate: "5000/min", usage: "5,727", lastUsed: "14 mins ago", created: "Dec 08, 2026" },
  { id: "k3", name: "Monitoring Agent", desc: "Health & metrics scraper token", key: "tfs_svc_...xc2q", type: "Service", status: "Expiring Soon", rate: "500/min", usage: "8,434", lastUsed: "1 hr ago", created: "Nov 28, 2026" },
  { id: "k4", name: "CI/CD Pipeline", desc: "Automated preview smoke test key", key: "tk_live_...8tck", type: "Standard", status: "Active", rate: "500/min", usage: "6,831", lastUsed: "Today", created: "Nov 18, 2026" },
  { id: "k5", name: "Legacy Test Key", desc: "Deprecated staging integration", key: "tk_test_...khxt", type: "Standard", status: "Revoked", rate: "100/min", usage: "1,388", lastUsed: "Never", created: "Nov 02, 2026" },
];

const STATUS_CLS = {
  Active: "border-emerald-500/30 bg-emerald-500/15 text-emerald-300",
  "Expiring Soon": "border-amber-500/30 bg-amber-500/15 text-amber-300",
  Revoked: "border-rose-500/30 bg-rose-500/15 text-rose-300",
};

const TYPE_CLS = {
  Service: "border-amber-500/30 bg-amber-500/10 text-amber-300",
  Standard: "border-cyan-500/30 bg-cyan-500/10 text-cyan-300",
};

export default function ApiKeysPro({ role = "owner" }) {
  const isViewer = String(role).toLowerCase() === "viewer";
  const [keys, setKeys] = useState(DEMO_KEYS);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [typeFilter, setTypeFilter] = useState("All");
  const [showCreate, setShowCreate] = useState(false);
  const [newName, setNewName] = useState("");
  const [newType, setNewType] = useState("Standard");
  const [newRate, setNewRate] = useState("1000/min");
  const [copiedId, setCopiedId] = useState(null);

  const filtered = useMemo(
    () =>
      keys.filter((k) => {
        const mQ = k.name.toLowerCase().includes(query.toLowerCase()) || k.desc.toLowerCase().includes(query.toLowerCase());
        const mS = statusFilter === "All" || k.status === statusFilter;
        const mT = typeFilter === "All" || k.type === typeFilter;
        return mQ && mS && mT;
      }),
    [keys, query, statusFilter, typeFilter]
  );

  const activeCount = keys.filter((k) => k.status === "Active").length;
  const serviceCount = keys.filter((k) => k.type === "Service").length;

  const handleCopy = (id, keyText) => {
    navigator.clipboard?.writeText(keyText);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1200);
  };

  const handleRevoke = (id) => {
    if (isViewer) return;
    setKeys((prev) => prev.map((k) => (k.id === id ? { ...k, status: "Revoked" } : k)));
  };

  const handleCreate = (e) => {
    e.preventDefault();
    if (isViewer || !newName.trim()) return;
    const rand = Math.random().toString(36).slice(2, 6);
    const prefix = newType === "Service" ? "tfs_svc_" : "tk_live_";
    const item = {
      id: `k_${Date.now()}`,
      name: newName.trim(),
      desc: `${newType} scoped tenant API key`,
      key: `${prefix}...${rand}`,
      type: newType,
      status: "Active",
      rate: newRate,
      usage: "0",
      lastUsed: "Never",
      created: "Dec 20, 2026",
    };
    setKeys((prev) => [item, ...prev]);
    setNewName("");
    setShowCreate(false);
  };

  return (
    <div className="rounded-2xl border border-slate-800 bg-[#0b1220] p-5 text-slate-100 shadow-2xl">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="text-xl font-bold tracking-tight">API Keys</h2>
            <span className="rounded-full border border-amber-500/40 bg-amber-500/10 px-2 py-0.5 text-[10px] font-semibold text-amber-300">
              Demo Data
            </span>
          </div>
          <p className="mt-0.5 text-xs text-slate-400">Manage scoped tenant API keys for programmatic access</p>
        </div>

        {!isViewer && (
          <button
            type="button"
            onClick={() => setShowCreate((v) => !v)}
            className="rounded-lg bg-sky-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-sky-400"
          >
            + Create API Key
          </button>
        )}
      </div>

      {!isViewer && showCreate && (
        <form onSubmit={handleCreate} className="mb-4 grid grid-cols-1 gap-2.5 rounded-xl border border-slate-700 bg-slate-900/70 p-3.5 text-xs md:grid-cols-4">
          <input
            required
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Key name (e.g. Analytics Sync)"
            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white focus:border-sky-500 focus:outline-none"
          />
          <select value={newType} onChange={(e) => setNewType(e.target.value)} className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-slate-200">
            <option value="Standard">Standard Key</option>
            <option value="Service">Service Key</option>
          </select>
          <select value={newRate} onChange={(e) => setNewRate(e.target.value)} className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-slate-200">
            <option value="100/min">100 / min</option>
            <option value="500/min">500 / min</option>
            <option value="1000/min">1000 / min</option>
            <option value="5000/min">5000 / min</option>
          </select>
          <button type="submit" className="rounded-lg bg-emerald-500 px-3 py-2 font-bold text-slate-950 hover:bg-emerald-400">
            Generate Key
          </button>
        </form>
      )}

      <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-800 border-l-4 border-l-blue-500 bg-[#0f172a] p-3.5">
          <p className="text-[10px] font-bold uppercase tracking-wider text-blue-400">Total Keys</p>
          <p className="mt-1 text-2xl font-bold">{keys.length}</p>
        </div>
        <div className="rounded-xl border border-slate-800 border-l-4 border-l-emerald-500 bg-[#0f172a] p-3.5">
          <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">Active</p>
          <p className="mt-1 text-2xl font-bold">{activeCount}</p>
        </div>
        <div className="rounded-xl border border-slate-800 border-l-4 border-l-amber-500 bg-[#0f172a] p-3.5">
          <p className="text-[10px] font-bold uppercase tracking-wider text-amber-400">Service Keys</p>
          <p className="mt-1 text-2xl font-bold">{serviceCount}</p>
        </div>
        <div className="rounded-xl border border-slate-800 border-l-4 border-l-cyan-500 bg-[#0f172a] p-3.5">
          <p className="text-[10px] font-bold uppercase tracking-wider text-cyan-400">Total Usage</p>
          <p className="mt-1 text-2xl font-bold">29.8K</p>
        </div>
      </div>

      <div className="rounded-xl border border-slate-800 bg-[#0f172a] p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-200">API Key List</span>
            <span className="rounded-full bg-cyan-500/15 px-2 py-0.5 text-[10px] font-bold text-cyan-300">{filtered.length} keys</span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by name..."
              className="w-44 rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-slate-100 placeholder-slate-500 focus:border-sky-500 focus:outline-none"
            />
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-slate-200">
              {["All", "Active", "Expiring Soon", "Revoked"].map((s) => <option key={s} value={s}>{s === "All" ? "Status: All" : s}</option>)}
            </select>
            <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-slate-200">
              {["All", "Service", "Standard"].map((t) => <option key={t} value={t}>{t === "All" ? "Type: All" : t}</option>)}
            </select>
            <button type="button" onClick={() => { setQuery(""); setStatusFilter("All"); setTypeFilter("All"); }} className="rounded-lg border border-slate-700 px-2.5 py-1.5 text-slate-300 hover:bg-slate-800">
              Reset
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-y border-slate-800 text-[10px] uppercase tracking-wider text-slate-400">
              <tr>
                <th className="py-2.5 pr-3">Name</th>
                <th className="py-2.5 pr-3">Key</th>
                <th className="py-2.5 pr-3">Type</th>
                <th className="py-2.5 pr-3">Status</th>
                <th className="py-2.5 pr-3">Rate Limit</th>
                <th className="py-2.5 pr-3">Usage</th>
                <th className="py-2.5 pr-3">Last Used</th>
                <th className="py-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {filtered.map((k) => (
                <tr key={k.id} className="hover:bg-slate-800/40">
                  <td className="py-3 pr-3">
                    <p className="font-semibold text-white">{k.name}</p>
                    <p className="text-[10px] text-slate-400">{k.desc}</p>
                  </td>
                  <td className="py-3 pr-3">
                    <div className="flex items-center gap-1.5">
                      <code className="rounded bg-slate-950 px-2 py-0.5 font-mono text-[11px] text-slate-300">{k.key}</code>
                      <button type="button" onClick={() => handleCopy(k.id, k.key)} className="rounded border border-slate-700 px-1.5 py-0.5 text-[10px] text-slate-300 hover:border-sky-400 hover:text-sky-300">
                        {copiedId === k.id ? "✓" : "Copy"}
                      </button>
                    </div>
                  </td>
                  <td className="py-3 pr-3"><span className={`rounded border px-2 py-0.5 text-[10px] font-semibold ${TYPE_CLS[k.type]}`}>{k.type}</span></td>
                  <td className="py-3 pr-3"><span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${STATUS_CLS[k.status]}`}>{k.status}</span></td>
                  <td className="py-3 pr-3 font-mono text-[11px] text-slate-300">{k.rate}</td>
                  <td className="py-3 pr-3 font-mono text-[11px] font-semibold text-white">{k.usage}</td>
                  <td className="py-3 pr-3 text-[11px] text-slate-400">{k.lastUsed}</td>
                  <td className="py-3 text-right">
                    {!isViewer && k.status !== "Revoked" ? (
                      <button type="button" onClick={() => handleRevoke(k.id)} className="rounded border border-rose-500/40 px-2 py-0.5 text-[10px] font-semibold text-rose-300 hover:bg-rose-500/20">
                        Revoke
                      </button>
                    ) : (
                      <span className="text-[10px] text-slate-500">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
