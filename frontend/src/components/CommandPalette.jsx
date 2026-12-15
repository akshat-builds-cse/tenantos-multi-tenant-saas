import { useEffect, useMemo, useState } from "react";

export default function CommandPalette({
  open,
  onClose,
  projects = [],
  onSelectTab,
  onSelectTenant,
  onSelectRole,
  onOpenProject,
}) {
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (!open) setQuery("");
  }, [open]);

  const commands = useMemo(() => {
    const base = [
      { id: "tab-projects", group: "Navigation", label: "Go to Projects Workspace", run: () => onSelectTab("projects") },
      { id: "tab-usage", group: "Navigation", label: "Go to Usage & Analytics", run: () => onSelectTab("usage") },
      { id: "tab-billing", group: "Navigation", label: "Go to Billing & Invoices", run: () => onSelectTab("billing") },
      { id: "tab-audit", group: "Navigation", label: "Go to Security Audit Log", run: () => onSelectTab("audit") },
      { id: "tab-keys", group: "Navigation", label: "Go to API Keys Manager", run: () => onSelectTab("keys") },
      { id: "tab-rbac", group: "Navigation", label: "Go to Team & RBAC Matrix", run: () => onSelectTab("rbac") },
      { id: "tenant-alpha", group: "Workspace", label: "Switch Tenant → Alpha Corp", run: () => onSelectTenant("alpha") },
      { id: "tenant-beta", group: "Workspace", label: "Switch Tenant → Beta Labs", run: () => onSelectTenant("beta") },
      { id: "role-owner", group: "RBAC", label: "Switch Role → Owner", run: () => onSelectRole("owner") },
      { id: "role-member", group: "RBAC", label: "Switch Role → Member", run: () => onSelectRole("member") },
      { id: "role-viewer", group: "RBAC", label: "Switch Role → Viewer", run: () => onSelectRole("viewer") },
      ...projects.map((p) => ({
        id: `proj-${p.id}`,
        group: "Project",
        label: `Open Project: ${p.name} (${p.status})`,
        run: () => {
          onSelectTab("projects");
          onOpenProject(p);
        },
      })),
    ];

    const q = query.trim().toLowerCase();
    if (!q) return base.slice(0, 10);
    return base.filter((c) => c.label.toLowerCase().includes(q) || c.group.toLowerCase().includes(q));
  }, [query, projects, onSelectTab, onSelectTenant, onSelectRole, onOpenProject]);

  if (!open) return null;

  return (
    <div
      onClick={onClose}
      style={{ position: "fixed", inset: 0, background: "rgba(15,23,42,0.55)", display: "grid", placeItems: "start center", paddingTop: "12vh", zIndex: 80 }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{ width: 540, maxWidth: "92vw", background: "#fff", borderRadius: 12, boxShadow: "0 24px 60px rgba(0,0,0,0.3)", overflow: "hidden" }}
      >
        <div style={{ padding: "12px 16px", borderBottom: "1px solid #e2e8f0", display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ fontSize: 12, fontWeight: 700, color: "#64748b", background: "#f1f5f9", padding: "3px 7px", borderRadius: 4 }}>⌘K</span>
          <input
            autoFocus
            type="text"
            placeholder="Type a command, tab, tenant, role, or project..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            style={{ flex: 1, border: "none", outline: "none", fontSize: 15 }}
          />
          <button type="button" onClick={onClose} style={{ border: "none", background: "none", color: "#64748b", cursor: "pointer" }}>
            ESC
          </button>
        </div>
        <div style={{ maxHeight: 340, overflowY: "auto", padding: 8 }}>
          {commands.length === 0 ? (
            <div style={{ padding: 16, color: "#64748b", fontSize: 14 }}>No matching commands.</div>
          ) : (
            commands.map((cmd) => (
              <button
                key={cmd.id}
                type="button"
                onClick={() => {
                  cmd.run();
                  onClose();
                }}
                style={{ width: "100%", textAlign: "left", padding: "10px 12px", borderRadius: 8, border: "none", background: "transparent", cursor: "pointer", display: "flex", justifyContent: "space-between", alignItems: "center" }}
              >
                <span style={{ fontSize: 14, color: "#0f172a" }}>{cmd.label}</span>
                <span style={{ fontSize: 11, color: "#64748b", background: "#f1f5f9", padding: "2px 8px", borderRadius: 999 }}>{cmd.group}</span>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
