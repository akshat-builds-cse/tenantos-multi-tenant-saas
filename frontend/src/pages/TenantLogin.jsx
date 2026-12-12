import { useEffect, useState } from "react";
import { appConfig } from "../../config.js";
import { getTenantSubdomain } from "../utils/tenantHost.js";

export default function TenantLogin() {
  const subdomain = getTenantSubdomain();
  const [tenant, setTenant] = useState({
    name: subdomain === "default" ? appConfig.platformName : subdomain.toUpperCase(),
    primaryColor: "#2563eb"
  });
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  useEffect(() => {
    if (subdomain === "default") return;

    fetch("http://localhost:5000/api/tenant/config", {
      headers: { "x-tenant-subdomain": subdomain }
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.name) {
          setTenant({
            name: data.name,
            primaryColor: data.branding?.primaryColor || "#2563eb"
          });
        }
      })
      .catch(() => {});
  }, [subdomain]);

  const handleSubmit = (e) => {
    e.preventDefault();
    alert(`Signing in to ${tenant.name} (${subdomain}) as ${email}`);
  };

  return (
    <div style={{ minHeight: "100vh", display: "grid", placeItems: "center", fontFamily: "sans-serif", background: "#f8fafc" }}>
      <form onSubmit={handleSubmit} style={{ width: "100%", maxWidth: 380, padding: 28, background: "#fff", borderRadius: 12, boxShadow: "0 4px 20px rgba(0,0,0,0.08)" }}>
        <h2 style={{ margin: "0 0 6px", color: tenant.primaryColor }}>{tenant.name}</h2>
        <p style={{ margin: "0 0 20px", fontSize: 13, color: "#64748b" }}>
          {appConfig.platformName} · Workspace: <strong>{subdomain}</strong>
        </p>

        <label style={{ display: "block", fontSize: 13, marginBottom: 6 }}>Work Email</label>
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder={`you@${subdomain}.com`}
          style={{ width: "100%", padding: 10, marginBottom: 14, borderRadius: 6, border: "1px solid #cbd5e1", boxSizing: "border-box" }}
        />

        <label style={{ display: "block", fontSize: 13, marginBottom: 6 }}>Password</label>
        <input
          type="password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={{ width: "100%", padding: 10, marginBottom: 18, borderRadius: 6, border: "1px solid #cbd5e1", boxSizing: "border-box" }}
        />

        <button
          type="submit"
          style={{ width: "100%", padding: 11, border: "none", borderRadius: 6, background: tenant.primaryColor, color: "#fff", fontWeight: 600, cursor: "pointer" }}
        >
          Sign in to {tenant.name}
        </button>
      </form>
    </div>
  );
}
