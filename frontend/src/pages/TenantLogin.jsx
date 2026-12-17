import { useState } from "react";
import { useNavigate } from "react-router-dom";

const WORKSPACES = {
  alpha: { name: "Alpha Corp", domain: "alpha.tenantos.app", color: "#4f46e5" },
  beta: { name: "Beta Labs", domain: "beta.tenantos.app", color: "#059669" },
};

export default function TenantLogin() {
  const navigate = useNavigate();
  const [tenantId, setTenantId] = useState(
    () => localStorage.getItem("tenantos_tenant") || "alpha"
  );
  const [role, setRole] = useState(
    () => localStorage.getItem("tenantos_role") || "owner"
  );
  const [email, setEmail] = useState("akshat@tenantos.io");

  const ws = WORKSPACES[tenantId] || WORKSPACES.alpha;

  function handleSubmit(e) {
    e.preventDefault();
    localStorage.setItem("tenantos_tenant", tenantId);
    localStorage.setItem("tenantos_role", role);
    localStorage.setItem("tenantos_email", email);
    navigate("/subscription");
  }

  return (
    <div style={{ minHeight: "100vh", display: "grid", placeItems: "center", background: "linear-gradient(135deg, #0f172a 0%, #1e293b 100%)", fontFamily: "system-ui, -apple-system, sans-serif", padding: 16 }}>
      <div style={{ width: 420, maxWidth: "100%", background: "#fff", borderRadius: 16, padding: 32, boxShadow: "0 25px 60px rgba(0,0,0,0.35)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 22 }}>
          <div style={{ width: 42, height: 42, borderRadius: 10, background: ws.color, color: "#fff", display: "grid", placeItems: "center", fontWeight: 800, fontSize: 20 }}>
            T
          </div>
          <div>
            <div style={{ fontWeight: 800, fontSize: 20, color: "#0f172a" }}>TenantOS</div>
            <div style={{ fontSize: 12, color: "#64748b" }}>{ws.domain}</div>
          </div>
        </div>

        <h1 style={{ margin: "0 0 6px", fontSize: 22, color: "#0f172a" }}>Sign in to {ws.name}</h1>
        <p style={{ margin: "0 0 20px", fontSize: 13, color: "#64748b" }}>
          Isolated Multi-Tenant B2B SaaS Workspace
        </p>

        <form onSubmit={handleSubmit} style={{ display: "grid", gap: 14 }}>
          <label style={{ fontSize: 12, fontWeight: 600, color: "#334155" }}>
            Workspace Tenant
            <select value={tenantId} onChange={(e) => setTenantId(e.target.value)} style={{ width: "100%", marginTop: 5, padding: "10px 12px", borderRadius: 8, border: "1px solid #cbd5e1", fontSize: 14 }}>
              <option value="alpha">Alpha Corp (alpha.tenantos.app)</option>
              <option value="beta">Beta Labs (beta.tenantos.app)</option>
            </select>
          </label>

          <label style={{ fontSize: 12, fontWeight: 600, color: "#334155" }}>
            Work Email
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required style={{ width: "100%", marginTop: 5, padding: "10px 12px", borderRadius: 8, border: "1px solid #cbd5e1", fontSize: 14, boxSizing: "border-box" }} />
          </label>

          <label style={{ fontSize: 12, fontWeight: 600, color: "#334155" }}>
            RBAC Role
            <select value={role} onChange={(e) => setRole(e.target.value)} style={{ width: "100%", marginTop: 5, padding: "10px 12px", borderRadius: 8, border: "1px solid #cbd5e1", fontSize: 14 }}>
              <option value="owner">Owner (Full Access + Billing)</option>
              <option value="admin">Admin (Manage Projects & Keys)</option>
              <option value="member">Member (Create & Update Projects)</option>
              <option value="viewer">Viewer (Read-Only)</option>
            </select>
          </label>

          <button type="submit" style={{ marginTop: 6, padding: "12px 16px", background: ws.color, color: "#fff", border: "none", borderRadius: 8, fontWeight: 700, fontSize: 15, cursor: "pointer" }}>
            Enter {ws.name} Workspace →
          </button>
        </form>
      </div>
    </div>
  );
}
