import logoImg from "../assets/logo.jpeg";
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

const DEMO_PASS = "TenantOS@2026";

export default function TenantLogin() {
  const navigate = useNavigate();
  const [tenantId, setTenantId] = useState("alpha");
  const [email, setEmail] = useState("akshat@tenantos.io");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("owner");
  const [error, setError] = useState("");

  function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (!email.trim() || !email.includes("@")) {
      setError("Please enter a valid work email address.");
      return;
    }
    if (!password) {
      setError("Password is required.");
      return;
    }
    if (password !== DEMO_PASS) {
      setError("Invalid email or password. Try the demo password shown below.");
      return;
    }

    localStorage.setItem(
      "tenantos_session",
      JSON.stringify({ tenantId, role, email: email.trim() })
    );
    sessionStorage.setItem("tenantos_authed", "true");
    navigate("/subscription");
  }

  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "radial-gradient(circle at 20% 15%, rgba(79,70,229,0.22), transparent 40%), #0b1120", padding: 20 }}>
      <form onSubmit={handleSubmit} style={{ width: "100%", maxWidth: 420, background: "#fff", color: "#0f172a", borderRadius: 16, padding: 28, boxShadow: "0 20px 50px rgba(0,0,0,0.4)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
          <img src={logoImg} alt="TenantOS" style={{ width: 38, height: 38, borderRadius: 10, objectFit: "cover" }} />
          <div>
            <div style={{ fontWeight: 800, fontSize: 16 }}>TenantOS</div>
            <div style={{ fontSize: 12, color: "#64748b" }}>{tenantId}.tenantos.app</div>
          </div>
        </div>

        <h2 style={{ margin: "0 0 4px", fontSize: 22 }}>Sign in to {tenantId === "beta" ? "Beta Labs" : "Alpha Corp"}</h2>
        <p style={{ margin: "0 0 18px", fontSize: 13, color: "#64748b" }}>Isolated Multi-Tenant B2B SaaS Workspace</p>

        {error && (
          <div style={{ padding: "10px 12px", borderRadius: 8, background: "#fee2e2", color: "#991b1b", fontSize: 13, fontWeight: 600, marginBottom: 14 }}>
            {error}
          </div>
        )}

        <label style={{ display: "block", fontSize: 12, fontWeight: 600, marginBottom: 4 }}>Workspace Tenant</label>
        <select value={tenantId} onChange={(e) => setTenantId(e.target.value)} style={{ width: "100%", padding: "9px 12px", borderRadius: 8, border: "1px solid #cbd5e1", marginBottom: 12 }}>
          <option value="alpha">Alpha Corp (alpha.tenantos.app)</option>
          <option value="beta">Beta Labs (beta.tenantos.app)</option>
        </select>

        <label style={{ display: "block", fontSize: 12, fontWeight: 600, marginBottom: 4 }}>Work Email</label>
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@company.com" style={{ width: "100%", padding: "9px 12px", borderRadius: 8, border: "1px solid #cbd5e1", marginBottom: 12, boxSizing: "border-box" }} />

        <label style={{ display: "block", fontSize: 12, fontWeight: 600, marginBottom: 4 }}>Password</label>
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter password" style={{ width: "100%", padding: "9px 12px", borderRadius: 8, border: "1px solid #cbd5e1", marginBottom: 12, boxSizing: "border-box" }} />

        <label style={{ display: "block", fontSize: 12, fontWeight: 600, marginBottom: 4 }}>RBAC Role</label>
        <select value={role} onChange={(e) => setRole(e.target.value)} style={{ width: "100%", padding: "9px 12px", borderRadius: 8, border: "1px solid #cbd5e1", marginBottom: 16 }}>
          <option value="owner">Owner (Full Access)</option>
          <option value="admin">Admin</option>
          <option value="member">Member</option>
          <option value="viewer">Viewer (Read-Only)</option>
        </select>

        <button type="submit" style={{ width: "100%", padding: "11px 16px", borderRadius: 9, border: "none", background: "linear-gradient(135deg,#4f46e5,#6366f1)", color: "#fff", fontWeight: 700, fontSize: 14, cursor: "pointer" }}>
          Sign in &amp; Continue →
        </button>

        <div style={{ marginTop: 12, fontSize: 11, color: "#64748b", textAlign: "center" }}>
          Demo Password: <code>TenantOS@2026</code> (Auth teammate HttpOnly cookie integration pending)
        </div>
      </form>
    </div>
  );
}
