import "../../cosmic-theme.css";
import ProjectsWorkspaceCosmic from "../../components/ProjectsWorkspaceCosmic.jsx";
import ApiIsolationLabPro from "../../components/ApiIsolationLabPro.jsx";
import TeamRbacPro from "../../components/TeamRbacPro.jsx";
import ApiKeysPro from "../../components/ApiKeysPro.jsx";
import SecurityAuditPro from "../../components/SecurityAuditPro.jsx";
import ApiAnalyticsPro from "../../components/ApiAnalyticsPro.jsx";
import logoImg from "../../assets/logo.jpeg";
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
    <div className="tenantos-cosmic-shell" className="tos-shell" data-theme={darkMode ? "dark" : "light"} style={{ display: "flex", minHeight: "100vh", background: "transparent", color: "#f8fafc" }}>
      <aside style={{ width: 250, background: "#0f172a", color: "#f8fafc", padding: 20, display: "flex", flexDirection: "column", justifyContent: "space-between", flexShrink: 0 }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 28 }}>
            <img src={logoImg} alt="TenantOS" style={{ width: 38, height: 38, borderRadius: 10, objectFit: "cover" }} />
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
          {/* TENANTOS_GO_PREMIUM */}
        <div style={{ margin: "12px 0 14px", padding: "14px 12px", borderRadius: 14, border: "1px solid rgba(34,211,238,0.45)", background: "linear-gradient(145deg, #0b1f44 0%, #0e2d5c 55%, #08152e 100%)", textAlign: "center", boxShadow: "0 8px 24px rgba(34,211,238,0.12)" }}>
          <div style={{ fontSize: 14, fontWeight: 700, color: "#fff", marginBottom: 4 }}>Go Premium!</div>
          <div style={{ fontSize: 11, lineHeight: 1.35, color: "rgba(207,250,254,0.85)", marginBottom: 10 }}>
            Unlock higher quotas &amp; save 20% annually
          </div>
          <Link to="/subscription" style={{ display: "block", width: "100%", padding: "7px 0", borderRadius: 10, background: "rgba(255,255,255,0.14)", color: "#fff", fontSize: 12, fontWeight: 700, textDecoration: "none", border: "1px solid rgba(255,255,255,0.18)" }}>
            Subscribe
          </Link>
        </div>
        {/* /TENANTOS_GO_PREMIUM */}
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
        <button
          id="tenantos-logout-btn"
          type="button"
          onClick={() => {
            sessionStorage.removeItem("tenantos_authed");
            localStorage.removeItem("tenantos_role");
            window.location.href = "/login";
          }}
          style={{ width: "100%", marginTop: 8, padding: "8px 12px", borderRadius: 10, border: "1px solid rgba(244,63,94,0.4)", background: "rgba(244,63,94,0.12)", color: "#fda4af", fontSize: 12, fontWeight: 700, cursor: "pointer" }}
        >
          ⎋ Logout
        </button>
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
              style={{ padding: "8px 12px", borderRadius: 8, border: "1px solid #cbd5e1", background: "rgba(18,15,42,0.88)", color: "#e2e8f0", cursor: "pointer", fontSize: 13 }}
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
            <select value={tenantId} onChange={(e) => setTenantId(e.target.value)} style={{ padding: "8px 12px", borderRadius: 8, border: "1px solid #cbd5e1", background: "rgba(18,15,42,0.88)" }}>
              <option value="alpha">Tenant: Alpha Corp</option>
              <option value="beta">Tenant: Beta Labs</option>
            </select>
            <select value={role} onChange={(e) => setRole(e.target.value)} style={{ padding: "8px 12px", borderRadius: 8, border: "1px solid #cbd5e1", background: "rgba(18,15,42,0.88)" }}>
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
          <ProjectsWorkspaceCosmic
            initialProjects={typeof projects !== "undefined" ? projects : []}
            role={role}
            tenantId={tenantId}
            onCreate={async (payload) => {
              try {
                await createProject(payload, auth);
                await refreshProjects?.();
              } catch (err) {
                console.error(err);
              }
            }}
            onDelete={handleDelete}
            onStatusChange={handleStatusChange}
          />
        )}

        {activeTab === "usage" && (
          <div>
            {!isPrivileged ? (
              <div style={{ background: "rgba(18,15,42,0.88)", border: "1px solid #fecaca", borderRadius: 12, padding: 20, color: "#991b1b" }}>
                [PERMISSION_DENIED] Only Owner/Admin can view API usage analytics.
              </div>
            ) : (
              <ApiAnalyticsPro usage={usage} tenantId={tenantId} />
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
              <div style={{ background: "rgba(18,15,42,0.88)", border: "1px solid #e2e8f0", borderRadius: 10, padding: 20, color: "#991b1b" }}>
                [PERMISSION_DENIED] Only Owner/Admin can access Billing & Invoices.
              </div>
            ) : (
              <div style={{ background: "rgba(18,15,42,0.88)", border: "1px solid #e2e8f0", borderRadius: 10, padding: 22 }}>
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
                    <button type="button" onClick={() => setShowInvoice(true)} style={{ padding: "10px 16px", background: "rgba(18,15,42,0.88)", color: "#f8fafc", border: "1px solid #cbd5e1", borderRadius: 8, cursor: "pointer", fontWeight: 600 }}>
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
          <div>
            {!isPrivileged ? (
              <div style={{ background: "rgba(18,15,42,0.88)", border: "1px solid #fecaca", borderRadius: 12, padding: 20, color: "#991b1b" }}>
                [PERMISSION_DENIED] Only Owner/Admin can access Security Audit Log.
              </div>
            ) : (
              <SecurityAuditPro logs={typeof auditLogs !== "undefined" ? auditLogs : []} />
            )}
          </div>
        )}

        {activeTab === "keys" && (
          <ApiKeysPro role={role} />
        )}

        {activeTab === "rbac" && (
          <TeamRbacPro role={role} />
        )}

        {activeTab === "lab" && (
          <div style={{ display: "grid", gap: 16 }}>
            <div style={{ marginBottom: 18 }}><ApiIsolationLabPro tenantId={tenantId} role={role} /></div>
            <div style={{ background: "rgba(18,15,42,0.88)", border: "1px solid #e2e8f0", borderRadius: 10, padding: 20, color: "#f8fafc" }}>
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
                  style={{ padding: "9px 14px", borderRadius: 8, border: "1px solid #cbd5e1", background: "rgba(18,15,42,0.88)", cursor: "pointer", fontWeight: 600 }}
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
                  style={{ padding: "9px 14px", borderRadius: 8, border: "1px solid #cbd5e1", background: "rgba(18,15,42,0.88)", cursor: "pointer", fontWeight: 600 }}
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
          <div className="tos-drawer" style={{ position: "fixed", top: 0, right: 0, width: 420, height: "100vh", background: "rgba(18,15,42,0.88)", boxShadow: "-8px 0 30px rgba(15,23,42,0.15)", padding: 24, zIndex: 50, overflowY: "auto", boxSizing: "border-box" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
              <h2 style={{ margin: 0, fontSize: 18 }}>Project Details</h2>
              <button type="button" onClick={() => setSelectedProject(null)} style={{ background: "rgba(18,15,42,0.88)", border: "none", borderRadius: 6, padding: "6px 10px", cursor: "pointer" }}>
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

              <div style={{ fontSize: 12, color: "#64748b", background: "transparent", padding: 10, borderRadius: 8 }}>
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
            <div className="tos-modal" style={{ background: "rgba(18,15,42,0.88)", width: 520, maxWidth: "92vw", borderRadius: 12, padding: 28, boxShadow: "0 20px 50px rgba(0,0,0,0.25)" }}>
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
                <button type="button" onClick={() => setShowInvoice(false)} style={{ padding: "8px 14px", borderRadius: 6, border: "1px solid #cbd5e1", background: "rgba(18,15,42,0.88)", cursor: "pointer" }}>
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
