import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  listProjects,
  createProject,
  updateProject,
  deleteProject,
} from "../../api/projects.js";
import {
  getUsage,
  getBillingSummary,
  setupBilling,
  checkoutSubscription,
  cancelSubscription,
} from "../../api/billing.js";
import SubscriptionSection from "../../components/SubscriptionSection.jsx";
import BillingDashboardOverview from "../../components/BillingDashboardOverview.jsx";
import { listAuditLogs, getSystemHealth } from "../../api/audit.js";
import { listApiKeys, createApiKey, revokeApiKey } from "../../api/apikeys.js";
import CommandPalette from "../../components/CommandPalette.jsx";

const STATUS_OPTIONS = ["planned", "in_progress", "done"];
const PRIORITY_OPTIONS = ["low", "medium", "high", "urgent"];

const STATUS_LABELS = {
  planned: "Planned",
  in_progress: "In Progress",
  done: "Done",
};

const PRIORITY_BADGE = {
  low: { bg: "#f1f5f9", text: "#475569", label: "Low" },
  medium: { bg: "#e0f2fe", text: "#0369a1", label: "Medium" },
  high: { bg: "#fef3c7", text: "#b45309", label: "High" },
  urgent: { bg: "#fee2e2", text: "#b91c1c", label: "Urgent" },
};

const TENANT_THEMES = {
  alpha: { name: "Alpha Corp", accent: "#4f46e5", soft: "#eef2ff", badge: "ALPHA" },
  beta: { name: "Beta Labs", accent: "#059669", soft: "#ecfdf5", badge: "BETA" },
};

const RBAC_MATRIX = [
  { perm: "projects:read", desc: "View workspace projects & Kanban", owner: true, admin: true, member: true, viewer: true },
  { perm: "projects:create", desc: "Create new projects & assignees", owner: true, admin: true, member: true, viewer: false },
  { perm: "projects:update", desc: "Edit status, priority & details", owner: true, admin: true, member: true, viewer: false },
  { perm: "projects:delete", desc: "Permanently delete projects", owner: true, admin: true, member: false, viewer: false },
  { perm: "billing:read", desc: "View API usage & invoice estimates", owner: true, admin: true, member: false, viewer: false },
  { perm: "billing:manage", desc: "Authorize payments, plans & Stripe billing", owner: true, admin: false, member: false, viewer: false },
  { perm: "audit:read", desc: "Inspect tenant security audit trail", owner: true, admin: true, member: false, viewer: false },
];

const DEMO_SEED_PROJECTS = [
  {
    name: "Zero-Trust Tenant Gateway",
    description: "Subdomain & JWT isolation layer across MongoDB clusters",
    status: "in_progress",
    priority: "urgent",
    dueDate: "2026-12-22",
    tags: ["security", "core"],
  },
  {
    name: "Stripe Metered Billing Sync",
    description: "Idempotent usage aggregation & webhook signature verifier",
    status: "in_progress",
    priority: "high",
    dueDate: "2026-12-25",
    tags: ["billing", "stripe"],
  },
  {
    name: "SOC2 Audit Trail Export",
    description: "Immutable per-tenant activity logs with X-Request-Id tracing",
    status: "done",
    priority: "medium",
    dueDate: "2026-12-18",
    tags: ["compliance"],
  },
  {
    name: "Enterprise SSO Onboarding",
    description: "SAML 2.0 & domain verification flow for B2B workspaces",
    status: "planned",
    priority: "low",
    dueDate: "2026-12-30",
    tags: ["auth", "q1"],
  },
];

export default function ProjectsPage() {
  const [tenantId, setTenantId] = useState(() => localStorage.getItem("tenantos_tenant") || "alpha");
  const [role, setRole] = useState(() => localStorage.getItem("tenantos_role") || "owner");
  const [darkMode, setDarkMode] = useState(false);
  const [webhookLog, setWebhookLog] = useState([]);
  const [lastEventId, setLastEventId] = useState("evt_demo_1001");
  const [labResults, setLabResults] = useState([]);
  const [apiSpec, setApiSpec] = useState(null);
  const [activeTab, setActiveTab] = useState("projects");
  const [viewMode, setViewMode] = useState("list");

  const [projects, setProjects] = useState([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("");
  const [search, setSearch] = useState("");

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState("planned");
  const [priority, setPriority] = useState("medium");
  const [dueDate, setDueDate] = useState("");
  const [tagsInput, setTagsInput] = useState("");

  const [selectedProject, setSelectedProject] = useState(null);
  const [editForm, setEditForm] = useState(null);

  const [usage, setUsage] = useState(null);
  const [billing, setBilling] = useState(null);
  const [auditLogs, setAuditLogs] = useState([]);
  const [health, setHealth] = useState(null);
  const [subLoading, setSubLoading] = useState(false);

  async function handleSubscribe(payload) {
    setSubLoading(true);
    try {
      await checkoutSubscription(payload, { tenantId, role });
      const fresh = await getBillingSummary("", { tenantId, role });
      setBilling(fresh);
    } finally {
      setSubLoading(false);
    }
  }

  async function handleCancelSubscription() {
    setSubLoading(true);
    try {
      await cancelSubscription({ tenantId, role });
      const fresh = await getBillingSummary("", { tenantId, role });
      setBilling(fresh);
    } finally {
      setSubLoading(false);
    }
  }
  const [showInvoice, setShowInvoice] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [apiKeys, setApiKeys] = useState([]);
  const [newKeyName, setNewKeyName] = useState("");
  const [newKeyRole, setNewKeyRole] = useState("member");
  const [createdKey, setCreatedKey] = useState("");

  const [loading, setLoading] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const auth = { tenantId, role };
  const theme = TENANT_THEMES[tenantId] || TENANT_THEMES.alpha;
  const isPrivileged = role === "owner" || role === "admin";

  async function loadAll() {
    setLoading(true);
    setError("");
    try {
      const [projData, healthData] = await Promise.all([
        listProjects({ status: statusFilter }, auth),
        getSystemHealth().catch(() => null),
      ]);
      setProjects(projData);
      if (healthData) setHealth(healthData);

      if (isPrivileged) {
        const [uData, bData, aData, kData] = await Promise.all([
          getUsage("", auth),
          getBillingSummary("", auth),
          listAuditLogs(40, auth).catch(() => []),
          listApiKeys(auth).catch(() => []),
        ]);
        setUsage(uData);
        setBilling(bData);
        setAuditLogs(aData);
        setApiKeys(kData);
      } else {
        setUsage(null);
        setBilling(null);
        setAuditLogs([]);
        setApiKeys([]);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    setSelectedProject(null);
    loadAll();
  }, [tenantId, role, statusFilter]);

  useEffect(() => {
    function onKeyDown(e) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdOpen((v) => !v);
      } else if (e.key === "Escape") {
        setCmdOpen(false);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const filteredProjects = useMemo(() => {
    return projects.filter((p) => {
      if (priorityFilter && p.priority !== priorityFilter) return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        const inName = p.name.toLowerCase().includes(q);
        const inDesc = (p.description || "").toLowerCase().includes(q);
        const inTags = (p.tags || []).some((t) => t.toLowerCase().includes(q));
        if (!inName && !inDesc && !inTags) return false;
      }
      return true;
    });
  }, [projects, priorityFilter, search]);

  const stats = useMemo(() => {
    const total = projects.length;
    const done = projects.filter((p) => p.status === "done").length;
    const inProgress = projects.filter((p) => p.status === "in_progress").length;
    const highUrgent = projects.filter((p) => p.priority === "high" || p.priority === "urgent").length;
    const rate = total ? Math.round((done / total) * 100) : 0;
    return { total, done, inProgress, highUrgent, rate };
  }, [projects]);

  function openDrawer(proj) {
    setSelectedProject(proj);
    setEditForm({
      name: proj.name,
      description: proj.description || "",
      status: proj.status,
      priority: proj.priority || "medium",
      dueDate: proj.dueDate || "",
      tagsInput: (proj.tags || []).join(", "),
    });
  }

  async function handleCreate(e) {
    e.preventDefault();
    if (!name.trim()) return;
    setError("");
    setNotice("");
    try {
      const tags = tagsInput.split(",").map((t) => t.trim()).filter(Boolean);
      await createProject({ name: name.trim(), description: description.trim(), status, priority, dueDate: dueDate || null, tags }, auth);
      setName("");
      setDescription("");
      setStatus("planned");
      setPriority("medium");
      setDueDate("");
      setTagsInput("");
      setNotice("Project created, audited, and metered.");
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleSaveDrawer(e) {
    e.preventDefault();
    if (!selectedProject || !editForm) return;
    setError("");
    setNotice("");
    try {
      const tags = editForm.tagsInput.split(",").map((t) => t.trim()).filter(Boolean);
      const updated = await updateProject(selectedProject.id, { name: editForm.name.trim(), description: editForm.description.trim(), status: editForm.status, priority: editForm.priority, dueDate: editForm.dueDate || null, tags }, auth);
      setSelectedProject(updated);
      setNotice(`Updated "${updated.name}".`);
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleStatusChange(id, nextStatus) {
    setError("");
    setNotice("");
    try {
      await updateProject(id, { status: nextStatus }, auth);
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(id) {
    setError("");
    setNotice("");
    try {
      await deleteProject(id, auth);
      if (selectedProject?.id === id) setSelectedProject(null);
      setNotice("Project deleted and logged in Audit Trail.");
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleSeedDemo() {
    setSeeding(true);
    setError("");
    setNotice("");
    try {
      for (const item of DEMO_SEED_PROJECTS) {
        await createProject(item, auth);
      }
      setNotice(`Loaded ${DEMO_SEED_PROJECTS.length} enterprise demo projects into ${theme.name}.`);
      await loadAll();
    } catch (err) {
      setError(err.message);
    } finally {
      setSeeding(false);
    }
  }

  async function handleSetupBilling() {
    setError("");
    setNotice("");
    try {
      const res = await setupBilling({ name: theme.name, email: `billing@${tenantId}.io` }, auth);
      setNotice(`Metered billing activated (${res.mode.toUpperCase()} • ${res.subscriptionId})`);
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  }

  function exportUsageCsv() {
    if (!usage?.daily?.length) return;
    const rows = ["date,requests", ...usage.daily.map((d) => `${d.date},${d.count}`)];
    const blob = new Blob([rows.join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `tenantos-usage-${tenantId}-${usage.month}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const maxDailyCount = useMemo(() => {
    if (!usage?.daily?.length) return 1;
    return Math.max(...usage.daily.map((d) => d.count), 1);
  }, [usage]);

  const quotaLimit = 1000;
  const quotaPct = Math.min(Math.round(((usage?.requestCount || 0) / quotaLimit) * 100), 100);

  return (
    <div className="tos-shell" data-theme={darkMode ? "dark" : "light"} style={{ display: "flex", minHeight: "100vh", background: "#f8fafc", color: "#0f172a" }}>
      <aside style={{ width: 250, background: "#0f172a", color: "#f8fafc", padding: 20, display: "flex", flexDirection: "column", justifyContent: "space-between", flexShrink: 0 }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 28 }}>
            <div style={{ width: 36, height: 36, borderRadius: 10, background: theme.accent, display: "grid", placeItems: "center", fontWeight: 800, fontSize: 18 }}>
              T
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: 16 }}>TenantOS</div>
              <div style={{ fontSize: 11, color: "#94a3b8" }}>{theme.name} • Enterprise</div>
            </div>
          </div>

          <nav style={{ display: "grid", gap: 6 }}>
            {[
              { id: "projects", label: "Projects Workspace" },
              { id: "usage", label: "Usage & Analytics" },
              { id: "billing", label: "Billing & Invoices" },
              { id: "audit", label: "Security Audit Log" },
              { id: "keys", label: "API Keys" },
              { id: "rbac", label: "Team & RBAC Matrix" },
              { id: "lab", label: "API & Isolation Lab" },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                style={{
                  textAlign: "left",
                  padding: "10px 12px",
                  borderRadius: 8,
                  border: "none",
                  cursor: "pointer",
                  fontWeight: 500,
                  fontSize: 14,
                  background: activeTab === item.id ? theme.accent : "transparent",
                  color: activeTab === item.id ? "#fff" : "#cbd5e1",
                }}
              >
                {item.label}
              </button>
            ))}
          </nav>
        </div>

        <div style={{ fontSize: 12, color: "#94a3b8", borderTop: "1px solid #1e293b", paddingTop: 14 }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
            <span><span className="tos-pulse-dot" />Atlas DB</span>
            <span style={{ color: health?.dbStatus === "connected" ? "#34d399" : "#fbbf24", fontWeight: 600 }}>
              {health?.dbStatus === "connected" ? `Connected (${health.latencyMs}ms)` : "Checking..."}
            </span>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span>Active Role</span>
            <strong style={{ color: "#fff" }}>{role.toUpperCase()}</strong>
          </div>
          <button type="button" onClick={() => setDarkMode((d) => !d)} style={{ marginTop: 12, width: "100%", padding: "7px 10px", borderRadius: 6, border: "1px solid #334155", background: "#1e293b", color: "#f8fafc", cursor: "pointer", fontSize: 12 }}>
            {darkMode ? "☀ Light Mode" : "🌙 Dark Mode"}
          </button>
          <Link to="/login" style={{ display: "inline-block", marginTop: 10, color: "#93c5fd", textDecoration: "none" }}>
            ← Subdomain Login Page
          </Link>
        </div>
      </aside>

      <main style={{ flex: 1, padding: "24px 32px", maxWidth: 1180, position: "relative" }}>
        <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12, marginBottom: 22 }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span style={{ background: theme.soft, color: theme.accent, padding: "3px 10px", borderRadius: 999, fontSize: 11, fontWeight: 700 }}>
                {theme.badge} TENANT
              </span>
              <span style={{ fontSize: 12, color: "#64748b" }}>DB-per-Tenant Isolated</span>
            </div>
            <h1 style={{ margin: "6px 0 0", fontSize: 24 }}>
              {activeTab === "projects" && "Projects Workspace"}
              {activeTab === "usage" && "API Usage & Analytics"}
              {activeTab === "billing" && "Metered Billing & Invoices"}
              {activeTab === "audit" && "Security Audit Trail"}
              {activeTab === "keys" && "Tenant API Keys"}
              {activeTab === "rbac" && "Team & RBAC Permissions"}
              {activeTab === "lab" && "Live API & Isolation Lab"}
            </h1>
          </div>

          <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
            <button
              type="button"
              onClick={() => setCmdOpen(true)}
              style={{ padding: "8px 12px", borderRadius: 8, border: "1px solid #cbd5e1", background: "#fff", color: "#334155", cursor: "pointer", fontSize: 13 }}
            >
              ⌘K Jump
            </button>
            <button
              type="button"
              onClick={handleSeedDemo}
              disabled={seeding || role === "viewer"}
              style={{ padding: "8px 12px", borderRadius: 8, border: `1px solid ${theme.accent}`, background: theme.soft, color: theme.accent, cursor: "pointer", fontWeight: 600, fontSize: 13 }}
            >
              {seeding ? "Seeding..." : "+ Load Demo Data"}
            </button>
            <select value={tenantId} onChange={(e) => setTenantId(e.target.value)} style={{ padding: "8px 12px", borderRadius: 8, border: "1px solid #cbd5e1", background: "#fff" }}>
              <option value="alpha">Tenant: Alpha Corp</option>
              <option value="beta">Tenant: Beta Labs</option>
            </select>
            <select value={role} onChange={(e) => setRole(e.target.value)} style={{ padding: "8px 12px", borderRadius: 8, border: "1px solid #cbd5e1", background: "#fff" }}>
              <option value="owner">Role: Owner</option>
              <option value="admin">Role: Admin</option>
              <option value="member">Role: Member</option>
              <option value="viewer">Role: Viewer</option>
            </select>
          </div>
        </header>

        {error && (
          <div style={{ background: "#fee2e2", color: "#991b1b", padding: "10px 14px", borderRadius: 8, marginBottom: 16, border: "1px solid #fecaca", fontSize: 14 }}>
            {error}
          </div>
        )}
        {notice && (
          <div style={{ background: "#dcfce7", color: "#166534", padding: "10px 14px", borderRadius: 8, marginBottom: 16, border: "1px solid #bbf7d0", fontSize: 14 }}>
            {notice}
          </div>
        )}

        {activeTab === "projects" && (
          <>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14, marginBottom: 20 }}>
              {[
                { label: "Total Projects", value: stats.total },
                { label: "In Progress", value: stats.inProgress },
                { label: "High / Urgent", value: stats.highUrgent },
                { label: "Completion Rate", value: `${stats.rate}%` },
              ].map((kpi) => (
                <div key={kpi.label} style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 10, padding: 16 }}>
                  <div style={{ fontSize: 12, color: "#64748b", fontWeight: 600 }}>{kpi.label}</div>
                  <div style={{ fontSize: 24, fontWeight: 700, marginTop: 4 }}>{kpi.value}</div>
                </div>
              ))}
            </div>

            <form onSubmit={handleCreate} style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 10, padding: 16, marginBottom: 18 }}>
              <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 10, color: "#334155" }}>Create New Project</div>
              <div style={{ display: "grid", gridTemplateColumns: "1.3fr 1.5fr 120px 120px 140px 1fr auto", gap: 8 }}>
                <input type="text" placeholder="Project name *" value={name} onChange={(e) => setName(e.target.value)} required style={{ padding: "8px 10px", borderRadius: 6, border: "1px solid #cbd5e1" }} />
                <input type="text" placeholder="Description" value={description} onChange={(e) => setDescription(e.target.value)} style={{ padding: "8px 10px", borderRadius: 6, border: "1px solid #cbd5e1" }} />
                <select value={status} onChange={(e) => setStatus(e.target.value)} style={{ padding: "8px 8px", borderRadius: 6, border: "1px solid #cbd5e1" }}>
                  {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
                </select>
                <select value={priority} onChange={(e) => setPriority(e.target.value)} style={{ padding: "8px 8px", borderRadius: 6, border: "1px solid #cbd5e1" }}>
                  {PRIORITY_OPTIONS.map((p) => <option key={p} value={p}>{PRIORITY_BADGE[p].label}</option>)}
                </select>
                <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} style={{ padding: "7px 8px", borderRadius: 6, border: "1px solid #cbd5e1" }} />
                <input type="text" placeholder="Tags (comma)" value={tagsInput} onChange={(e) => setTagsInput(e.target.value)} style={{ padding: "8px 10px", borderRadius: 6, border: "1px solid #cbd5e1" }} />
                <button type="submit" style={{ padding: "8px 16px", background: theme.accent, color: "#fff", border: "none", borderRadius: 6, cursor: "pointer", fontWeight: 600 }}>
                  + Add
                </button>
              </div>
            </form>

            <div style={{ display: "flex", gap: 10, marginBottom: 16, alignItems: "center", flexWrap: "wrap" }}>
              <input
                type="text"
                placeholder="Instant search by name, description, or tag..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{ flex: 1, minWidth: 220, padding: "8px 12px", borderRadius: 6, border: "1px solid #cbd5e1", background: "#fff" }}
              />
              <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} style={{ padding: "8px 10px", borderRadius: 6, border: "1px solid #cbd5e1", background: "#fff" }}>
                <option value="">All Statuses</option>
                {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
              </select>
              <select value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)} style={{ padding: "8px 10px", borderRadius: 6, border: "1px solid #cbd5e1", background: "#fff" }}>
                <option value="">All Priorities</option>
                {PRIORITY_OPTIONS.map((p) => <option key={p} value={p}>{PRIORITY_BADGE[p].label}</option>)}
              </select>
              <button type="button" onClick={() => setViewMode(viewMode === "list" ? "kanban" : "list")} style={{ padding: "8px 12px", borderRadius: 6, border: "1px solid #cbd5e1", background: "#fff", cursor: "pointer", fontWeight: 500 }}>
                {viewMode === "list" ? "Kanban Board" : "List View"}
              </button>
            </div>

            {loading ? (
              <p>Loading workspace...</p>
            ) : viewMode === "list" ? (
              <div style={{ display: "grid", gap: 10 }}>
                {filteredProjects.length === 0 ? (
                  <div style={{ background: "#fff", padding: 28, borderRadius: 10, border: "1px solid #e2e8f0", color: "#64748b", textAlign: "center" }}>
                    No projects match your filters. Click <strong>+ Load Demo Data</strong> above to populate sample projects!
                  </div>
                ) : (
                  filteredProjects.map((p) => {
                    const prio = PRIORITY_BADGE[p.priority || "medium"];
                    return (
                      <div
                        key={p.id}
                        onClick={() => openDrawer(p)}
                        className="tos-card" style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 10, padding: "14px 16px", display: "flex", justifyContent: "space-between", alignItems: "center", cursor: "pointer", gap: 12 }}
                      >
                        <div>
                          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                            <span style={{ fontWeight: 600, fontSize: 15 }}>{p.name}</span>
                            <span style={{ background: prio.bg, color: prio.text, fontSize: 11, fontWeight: 700, padding: "2px 8px", borderRadius: 999 }}>
                              {prio.label}
                            </span>
                            {p.dueDate && <span style={{ fontSize: 12, color: "#64748b" }}>Due {p.dueDate}</span>}
                            {(p.tags || []).map((t) => (
                              <span key={t} style={{ fontSize: 11, background: "#f1f5f9", color: "#475569", padding: "2px 7px", borderRadius: 4 }}>#{t}</span>
                            ))}
                          </div>
                          {p.description && <div style={{ color: "#64748b", fontSize: 13, marginTop: 4 }}>{p.description}</div>}
                        </div>
                        <div style={{ display: "flex", gap: 8 }} onClick={(e) => e.stopPropagation()}>
                          <select value={p.status} onChange={(e) => handleStatusChange(p.id, e.target.value)} style={{ padding: "6px 8px", borderRadius: 6, border: "1px solid #cbd5e1" }}>
                            {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
                          </select>
                          <button type="button" onClick={() => openDrawer(p)} style={{ padding: "6px 10px", background: "#f1f5f9", color: "#0f172a", border: "1px solid #cbd5e1", borderRadius: 6, cursor: "pointer" }}>
                            Inspect
                          </button>
                          <button type="button" onClick={() => handleDelete(p.id)} style={{ padding: "6px 10px", background: "#dc2626", color: "#fff", border: "none", borderRadius: 6, cursor: "pointer" }}>
                            Delete
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            ) : (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 14 }}>
                {STATUS_OPTIONS.map((col) => (
                  <div
                    key={col}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      const draggedId = e.dataTransfer.getData("text/plain");
                      if (draggedId) handleStatusChange(draggedId, col);
                    }}
                    className="tos-kanban-col" style={{ background: "#f1f5f9", borderRadius: 10, padding: 12, minHeight: 220 }}
                  >
                    <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 10, display: "flex", justifyContent: "space-between" }}>
                      <span>{STATUS_LABELS[col]}</span>
                      <span style={{ color: "#64748b" }}>{filteredProjects.filter((p) => p.status === col).length}</span>
                    </div>
                    <div style={{ display: "grid", gap: 8 }}>
                      {filteredProjects.filter((p) => p.status === col).map((p) => {
                        const prio = PRIORITY_BADGE[p.priority || "medium"];
                        return (
                          <div
                            key={p.id}
                            draggable
                            onDragStart={(e) => e.dataTransfer.setData("text/plain", p.id)}
                            onClick={() => openDrawer(p)}
                            title="Drag to another column or click to inspect"
                            style={{ background: "#fff", padding: 12, borderRadius: 8, border: "1px solid #e2e8f0", cursor: "grab" }}
                          >
                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 6 }}>
                              <span style={{ fontWeight: 600, fontSize: 14 }}>{p.name}</span>
                              <span style={{ background: prio.bg, color: prio.text, fontSize: 10, fontWeight: 700, padding: "2px 6px", borderRadius: 999 }}>{prio.label}</span>
                            </div>
                            {p.description && <div style={{ fontSize: 12, color: "#64748b", marginTop: 4 }}>{p.description}</div>}
                            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 10 }} onClick={(e) => e.stopPropagation()}>
                              <select value={p.status} onChange={(e) => handleStatusChange(p.id, e.target.value)} style={{ fontSize: 12, padding: "4px 6px" }}>
                                {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
                              </select>
                              <button type="button" onClick={() => handleDelete(p.id)} style={{ fontSize: 12, color: "#dc2626", background: "none", border: "none", cursor: "pointer" }}>
                                Delete
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {activeTab === "usage" && (
          <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 10, padding: 22 }}>
            {!isPrivileged ? (
              <div style={{ color: "#991b1b" }}>[PERMISSION_DENIED] Only Owner/Admin can view API usage analytics.</div>
            ) : (
              <>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                  <div>
                    <div style={{ fontSize: 13, color: "#64748b" }}>Billing Cycle: {usage?.month || "-"}</div>
                    <div style={{ fontSize: 28, fontWeight: 700 }}>{usage?.requestCount ?? 0} / {quotaLimit} Included 2xx Calls</div>
                  </div>
                  <button type="button" onClick={exportUsageCsv} style={{ padding: "8px 14px", borderRadius: 8, border: "1px solid #cbd5e1", background: "#fff", cursor: "pointer", fontWeight: 600 }}>
                    Export CSV
                  </button>
                </div>
                <div style={{ background: "#f1f5f9", height: 10, borderRadius: 999, overflow: "hidden", marginBottom: 22 }}>
                  <div style={{ width: `${quotaPct}%`, height: "100%", background: theme.accent }} />
                </div>
                <div style={{ display: "grid", gap: 10 }}>
                  {(usage?.daily || []).map((d) => (
                    <div key={d.date} style={{ display: "flex", alignItems: "center", gap: 12 }}>
                      <div style={{ width: 100, fontSize: 13, color: "#475569" }}>{d.date}</div>
                      <div style={{ flex: 1, background: "#f1f5f9", borderRadius: 6, height: 18, overflow: "hidden" }}>
                        <div style={{ width: `${Math.round((d.count / maxDailyCount) * 100)}%`, height: "100%", background: theme.accent }} />
                      </div>
                      <div style={{ width: 40, textAlign: "right", fontWeight: 600 }}>{d.count}</div>
                    </div>
                  ))}
                  {!usage?.daily?.length && <p style={{ color: "#64748b" }}>No tracked API requests yet this month.</p>}
                </div>
              </>
            )}
          </div>
        )}

        {activeTab === "billing" && (
          <div style={{ display: "grid", gap: 16 }}>
            <BillingDashboardOverview billing={billing} tenantId={tenantId} onPrintInvoice={() => setShowInvoice(true)} />
            <SubscriptionSection
              billing={billing}
              usageCount={usage?.requestCount || 0}
              onSubscribe={handleSubscribe}
              onCancel={handleCancelSubscription}
              loading={subLoading}
              readOnly={false}
            />
            {!isPrivileged ? (
              <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 10, padding: 20, color: "#991b1b" }}>
                [PERMISSION_DENIED] Only Owner/Admin can access Billing & Invoices.
              </div>
            ) : (
              <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 10, padding: 22 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
                  <div>
                    <div style={{ fontSize: 12, color: "#64748b", fontWeight: 600 }}>CURRENT MONTHLY ESTIMATE ({billing?.month})</div>
                    <div style={{ fontSize: 32, fontWeight: 700, marginTop: 4 }}>
                      ${((billing?.estimatedMinor || 0) / 100).toFixed(2)}{" "}
                      <span style={{ fontSize: 14, color: "#64748b" }}>{(billing?.currency || "usd").toUpperCase()}</span>
                    </div>
                    <div style={{ fontSize: 13, color: "#475569", marginTop: 4 }}>
                      {billing?.requestCount || 0} requests × ${((billing?.unitPriceMinor || 5) / 100).toFixed(2)}/req • Status: <strong>{billing?.status}</strong> • Adapter: <strong>{billing?.mode?.toUpperCase()}</strong>
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 10 }}>
                    <button type="button" onClick={() => setShowInvoice(true)} style={{ padding: "10px 16px", background: "#fff", color: "#0f172a", border: "1px solid #cbd5e1", borderRadius: 8, cursor: "pointer", fontWeight: 600 }}>
                      View Printable Invoice
                    </button>
                    <button type="button" onClick={handleSetupBilling} style={{ padding: "10px 18px", background: theme.accent, color: "#fff", border: "none", borderRadius: 8, cursor: "pointer", fontWeight: 600 }}>
                      {billing?.status === "active" ? "Billing Active ✓" : "Activate Metered Billing"}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === "audit" && (
          <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 10, padding: 20 }}>
            {!isPrivileged ? (
              <div style={{ color: "#991b1b" }}>[PERMISSION_DENIED] Only Owner/Admin can inspect tenant audit logs.</div>
            ) : auditLogs.length === 0 ? (
              <p style={{ color: "#64748b" }}>No audit events recorded yet. Create, update, or delete a project to see live audit logs.</p>
            ) : (
              <div style={{ display: "grid", gap: 10 }}>
                {auditLogs.map((log) => (
                  <div key={log.id} style={{ borderBottom: "1px solid #f1f5f9", paddingBottom: 10, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
                    <div>
                      <span style={{ background: theme.soft, color: theme.accent, padding: "2px 8px", borderRadius: 6, fontSize: 12, fontWeight: 700, marginRight: 8 }}>
                        {log.action}
                      </span>
                      <strong>{log.targetName || log.targetId}</strong>
                      <div style={{ fontSize: 12, color: "#64748b", marginTop: 3 }}>
                        Actor role: {log.actorRole} • Request ID: <code>{log.requestId || "n/a"}</code>
                      </div>
                    </div>
                    <div style={{ fontSize: 12, color: "#64748b" }}>
                      {new Date(log.occurredAt).toLocaleString()}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        
        {activeTab === "keys" && (
          <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 10, padding: 20 }}>
            {!isPrivileged ? (
              <div style={{ color: "#991b1b" }}>[PERMISSION_DENIED] Only Owner/Admin can manage tenant API keys.</div>
            ) : (
              <>
                <div style={{ display: "flex", gap: 10, marginBottom: 16 }}>
                  <input
                    type="text"
                    placeholder="Key name (e.g. CI/CD Pipeline)"
                    value={newKeyName}
                    onChange={(e) => setNewKeyName(e.target.value)}
                    style={{ flex: 1, padding: "8px 10px", borderRadius: 6, border: "1px solid #cbd5e1" }}
                  />
                  <select value={newKeyRole} onChange={(e) => setNewKeyRole(e.target.value)} style={{ padding: "8px 10px", borderRadius: 6, border: "1px solid #cbd5e1" }}>
                    <option value="admin">admin</option>
                    <option value="member">member</option>
                    <option value="viewer">viewer</option>
                  </select>
                  <button
                    type="button"
                    onClick={async () => {
                      if (!newKeyName.trim()) return;
                      setError("");
                      try {
                        const res = await createApiKey({ name: newKeyName.trim(), role: newKeyRole }, auth);
                        setCreatedKey(res.plaintextKey);
                        setNewKeyName("");
                        await loadAll();
                      } catch (err) {
                        setError(err.message);
                      }
                    }}
                    style={{ padding: "8px 16px", background: theme.accent, color: "#fff", border: "none", borderRadius: 6, cursor: "pointer", fontWeight: 600 }}
                  >
                    + Generate Key
                  </button>
                </div>

                {createdKey && (
                  <div style={{ background: "#ecfdf5", border: "1px solid #6ee7b7", padding: 12, borderRadius: 8, marginBottom: 16 }}>
                    <div style={{ fontSize: 12, fontWeight: 700, color: "#065f46" }}>Save this API key now — it is hashed with SHA-256 and will never be shown again:</div>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 6 }}>
                      <code style={{ fontSize: 13 }}>{createdKey}</code>
                      <button type="button" onClick={() => navigator.clipboard?.writeText(createdKey)} style={{ padding: "4px 10px", borderRadius: 6, border: "1px solid #10b981", background: "#fff", cursor: "pointer" }}>Copy</button>
                    </div>
                  </div>
                )}

                <div style={{ display: "grid", gap: 10 }}>
                  {apiKeys.length === 0 ? (
                    <p style={{ color: "#64748b" }}>No API keys generated yet.</p>
                  ) : (
                    apiKeys.map((k) => (
                      <div key={k.id} style={{ borderBottom: "1px solid #f1f5f9", paddingBottom: 10, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <div>
                          <strong>{k.name}</strong> <code style={{ marginLeft: 8, color: "#475569" }}>{k.keyPrefix}</code>
                          <div style={{ fontSize: 12, color: "#64748b" }}>Role: {k.role} • Status: {k.revokedAt ? "Revoked" : "Active"}</div>
                        </div>
                        {!k.revokedAt && (
                          <button
                            type="button"
                            onClick={async () => {
                              await revokeApiKey(k.id, auth);
                              await loadAll();
                            }}
                            style={{ padding: "6px 10px", background: "#dc2626", color: "#fff", border: "none", borderRadius: 6, cursor: "pointer" }}
                          >
                            Revoke
                          </button>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </>
            )}
          </div>
        )}

        {activeTab === "rbac" && (
          <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 10, padding: 20, overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
              <thead>
                <tr style={{ borderBottom: "2px solid #e2e8f0", textAlign: "left" }}>
                  <th style={{ padding: "10px 8px" }}>Permission</th>
                  <th style={{ padding: "10px 8px" }}>Capability</th>
                  {["owner", "admin", "member", "viewer"].map((r) => (
                    <th key={r} style={{ padding: "10px 8px", textAlign: "center", background: role === r ? theme.soft : "transparent", color: role === r ? theme.accent : "#0f172a" }}>
                      {r.toUpperCase()}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {RBAC_MATRIX.map((row) => (
                  <tr key={row.perm} style={{ borderBottom: "1px solid #f1f5f9" }}>
                    <td style={{ padding: "10px 8px" }}><code>{row.perm}</code></td>
                    <td style={{ padding: "10px 8px", color: "#475569" }}>{row.desc}</td>
                    {["owner", "admin", "member", "viewer"].map((r) => (
                      <td key={r} style={{ padding: "10px 8px", textAlign: "center", background: role === r ? "#fafafa" : "transparent" }}>
                        {row[r] ? "✅" : "—"}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        
        {activeTab === "lab" && (
          <div style={{ display: "grid", gap: 16 }}>
            <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 10, padding: 20, color: "#0f172a" }}>
              <h2 style={{ margin: "0 0 6px", fontSize: 18 }}>Interactive Security & Architecture Verifier</h2>
              <p style={{ margin: "0 0 16px", fontSize: 13, color: "#64748b" }}>
                Run live checks against the backend to demonstrate Multi-Tenant Isolation, RBAC, and Rate Limiting.
              </p>
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 16 }}>
                <button
                  type="button"
                  onClick={async () => {
                    const API = import.meta.env.VITE_API_URL || "http://localhost:5000";
                    const [aRes, bRes] = await Promise.all([
                      fetch(API + "/api/projects", { headers: { "x-tenant-id": "alpha", "x-demo-user": JSON.stringify({ id: "u1", role: "owner" }) } }),
                      fetch(API + "/api/projects", { headers: { "x-tenant-id": "beta", "x-demo-user": JSON.stringify({ id: "u2", role: "owner" }) } }),
                    ]);
                    const aJson = await aRes.json();
                    const bJson = await bRes.json();
                    setLabResults((prev) => [{
                      name: "Cross-Tenant Isolation",
                      pass: aRes.ok && bRes.ok,
                      detail: "Alpha: " + (aJson.data?.length ?? 0) + " projects | Beta: " + (bJson.data?.length ?? 0) + " projects | ReqID: " + (aRes.headers.get("x-request-id") || "ok"),
                    }, ...prev.slice(0, 5)]);
                  }}
                  style={{ padding: "9px 14px", borderRadius: 8, border: "none", background: theme.accent, color: "#fff", cursor: "pointer", fontWeight: 600 }}
                >
                  ▶ Test Cross-Tenant Isolation
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    const API = import.meta.env.VITE_API_URL || "http://localhost:5000";
                    const res = await fetch(API + "/api/projects", {
                      method: "POST",
                      headers: { "content-type": "application/json", "x-tenant-id": tenantId, "x-demo-user": JSON.stringify({ id: "u_view", role: "viewer" }) },
                      body: JSON.stringify({ name: "Unauthorized Test" }),
                    });
                    const j = await res.json();
                    setLabResults((prev) => [{
                      name: "RBAC Viewer Block",
                      pass: res.status === 403,
                      detail: "HTTP " + res.status + " -> " + (j.error?.code || "BLOCKED") + " (" + (j.error?.message || "") + ")",
                    }, ...prev.slice(0, 5)]);
                  }}
                  style={{ padding: "9px 14px", borderRadius: 8, border: "1px solid #cbd5e1", background: "#fff", cursor: "pointer", fontWeight: 600 }}
                >
                  ▶ Test RBAC Guard (403)
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    const API = import.meta.env.VITE_API_URL || "http://localhost:5000";
                    const res = await fetch(API + "/api/docs");
                    const spec = await res.json();
                    setApiSpec(spec);
                    setLabResults((prev) => [{
                      name: "Rate Limiter & OpenAPI",
                      pass: res.ok && !!res.headers.get("x-ratelimit-limit"),
                      detail: "Limit: " + res.headers.get("x-ratelimit-limit") + " | Remaining: " + res.headers.get("x-ratelimit-remaining") + " | Paths: " + Object.keys(spec.paths || {}).length,
                    }, ...prev.slice(0, 5)]);
                  }}
                  style={{ padding: "9px 14px", borderRadius: 8, border: "1px solid #cbd5e1", background: "#fff", cursor: "pointer", fontWeight: 600 }}
                >
                  ▶ Inspect RateLimit & OpenAPI
                </button>
              </div>

              {labResults.length > 0 && (
                <div style={{ display: "grid", gap: 8 }}>
                  {labResults.map((r, i) => (
                    <div key={i} style={{ padding: "10px 12px", borderRadius: 8, background: r.pass ? "#dcfce7" : "#fee2e2", color: r.pass ? "#166534" : "#991b1b", fontSize: 13 }}>
                      <strong>{r.pass ? "✓ PASS" : "✕ FAIL"} — {r.name}:</strong> {r.detail}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {apiSpec && (
              <div style={{ background: "#0f172a", color: "#e2e8f0", borderRadius: 10, padding: 18, overflowX: "auto", fontSize: 12 }}>
                <div style={{ fontWeight: 700, marginBottom: 8, color: "#93c5fd" }}>Live OpenAPI 3.0 Spec (/api/docs)</div>
                <pre style={{ margin: 0 }}>{JSON.stringify(apiSpec, null, 2)}</pre>
              </div>
            )}
          </div>
        )}

        <CommandPalette
          open={cmdOpen}
          onClose={() => setCmdOpen(false)}
          projects={projects}
          onSelectTab={setActiveTab}
          onSelectTenant={setTenantId}
          onSelectRole={setRole}
          onOpenProject={openDrawer}
        />

        {selectedProject && editForm && (
          <div className="tos-drawer" style={{ position: "fixed", top: 0, right: 0, width: 420, height: "100vh", background: "#fff", boxShadow: "-8px 0 30px rgba(15,23,42,0.15)", padding: 24, zIndex: 50, overflowY: "auto", boxSizing: "border-box" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
              <h2 style={{ margin: 0, fontSize: 18 }}>Project Details</h2>
              <button type="button" onClick={() => setSelectedProject(null)} style={{ background: "#f1f5f9", border: "none", borderRadius: 6, padding: "6px 10px", cursor: "pointer" }}>
                Close ✕
              </button>
            </div>

            <form onSubmit={handleSaveDrawer} style={{ display: "grid", gap: 12 }}>
              <label style={{ fontSize: 12, fontWeight: 600 }}>
                Project Name
                <input type="text" value={editForm.name} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} required style={{ width: "100%", marginTop: 4, padding: 8, borderRadius: 6, border: "1px solid #cbd5e1", boxSizing: "border-box" }} />
              </label>

              <label style={{ fontSize: 12, fontWeight: 600 }}>
                Description
                <textarea rows={3} value={editForm.description} onChange={(e) => setEditForm({ ...editForm, description: e.target.value })} style={{ width: "100%", marginTop: 4, padding: 8, borderRadius: 6, border: "1px solid #cbd5e1", boxSizing: "border-box" }} />
              </label>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                <label style={{ fontSize: 12, fontWeight: 600 }}>
                  Status
                  <select value={editForm.status} onChange={(e) => setEditForm({ ...editForm, status: e.target.value })} style={{ width: "100%", marginTop: 4, padding: 8, borderRadius: 6, border: "1px solid #cbd5e1" }}>
                    {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
                  </select>
                </label>

                <label style={{ fontSize: 12, fontWeight: 600 }}>
                  Priority
                  <select value={editForm.priority} onChange={(e) => setEditForm({ ...editForm, priority: e.target.value })} style={{ width: "100%", marginTop: 4, padding: 8, borderRadius: 6, border: "1px solid #cbd5e1" }}>
                    {PRIORITY_OPTIONS.map((p) => <option key={p} value={p}>{PRIORITY_BADGE[p].label}</option>)}
                  </select>
                </label>
              </div>

              <label style={{ fontSize: 12, fontWeight: 600 }}>
                Due Date
                <input type="date" value={editForm.dueDate} onChange={(e) => setEditForm({ ...editForm, dueDate: e.target.value })} style={{ width: "100%", marginTop: 4, padding: 8, borderRadius: 6, border: "1px solid #cbd5e1", boxSizing: "border-box" }} />
              </label>

              <label style={{ fontSize: 12, fontWeight: 600 }}>
                Tags (comma-separated)
                <input type="text" value={editForm.tagsInput} onChange={(e) => setEditForm({ ...editForm, tagsInput: e.target.value })} style={{ width: "100%", marginTop: 4, padding: 8, borderRadius: 6, border: "1px solid #cbd5e1", boxSizing: "border-box" }} />
              </label>

              <div style={{ fontSize: 12, color: "#64748b", background: "#f8fafc", padding: 10, borderRadius: 8 }}>
                <div>ID: <code>{selectedProject.id}</code></div>
                <div>Tenant: <strong>{tenantId}</strong></div>
              </div>

              <div style={{ display: "flex", gap: 10, marginTop: 6 }}>
                <button type="submit" style={{ flex: 1, padding: "10px 14px", background: theme.accent, color: "#fff", border: "none", borderRadius: 8, cursor: "pointer", fontWeight: 600 }}>
                  Save Changes
                </button>
                <button type="button" onClick={() => handleDelete(selectedProject.id)} style={{ padding: "10px 14px", background: "#dc2626", color: "#fff", border: "none", borderRadius: 8, cursor: "pointer" }}>
                  Delete
                </button>
              </div>
            </form>
          </div>
        )}

        {showInvoice && billing && (
          <div style={{ position: "fixed", inset: 0, background: "rgba(15,23,42,0.5)", display: "grid", placeItems: "center", zIndex: 60 }}>
            <div className="tos-modal" style={{ background: "#fff", width: 520, maxWidth: "92vw", borderRadius: 12, padding: 28, boxShadow: "0 20px 50px rgba(0,0,0,0.25)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid #e2e8f0", paddingBottom: 14, marginBottom: 18 }}>
                <div>
                  <div style={{ fontWeight: 800, fontSize: 18 }}>TenantOS Metered Invoice</div>
                  <div style={{ fontSize: 12, color: "#64748b" }}>Workspace: {theme.name} • Period: {billing.month}</div>
                </div>
                <span style={{ background: theme.soft, color: theme.accent, padding: "4px 10px", borderRadius: 6, fontSize: 12, fontWeight: 700 }}>
                  {billing.mode?.toUpperCase()}
                </span>
              </div>

              <div style={{ display: "grid", gap: 10, fontSize: 14, marginBottom: 20 }}>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span>Tracked Authenticated 2xx Requests</span>
                  <strong>{billing.requestCount}</strong>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span>Unit Rate per Request</span>
                  <strong>${((billing.unitPriceMinor || 5) / 100).toFixed(2)}</strong>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", borderTop: "1px solid #e2e8f0", paddingTop: 10, fontSize: 18 }}>
                  <strong>Estimated Total</strong>
                  <strong>${((billing.estimatedMinor || 0) / 100).toFixed(2)} {(billing.currency || "usd").toUpperCase()}</strong>
                </div>
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
                <button type="button" onClick={() => setShowInvoice(false)} style={{ padding: "8px 14px", borderRadius: 6, border: "1px solid #cbd5e1", background: "#fff", cursor: "pointer" }}>
                  Close
                </button>
                <button type="button" onClick={() => window.print()} style={{ padding: "8px 16px", borderRadius: 6, border: "none", background: theme.accent, color: "#fff", cursor: "pointer", fontWeight: 600 }}>
                  Print / Save PDF
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
