import logoImg from "../assets/logo.jpeg";
import React, { useState } from "react";
import ContactSupportModal from "../components/ContactSupportModal";
import { Link } from "react-router-dom";

const FEATURES = [
  { title: "Multi-Tenant Isolation", desc: "Dedicated database-per-tenant routing with dynamic tenantResolver and subdomain awareness." },
  { title: "Dual-Mode Billing Engine", desc: "Monthly/Annual plans, overage calculation, webhooks, invoices, and instant Stripe-ready adapter." },
  { title: "Quota & Subscription Guards", desc: "Automated HTTP 402 enforcement, grace-period warnings, and plan-based project limits." },
  { title: "Audit Logs & CSV Exports", desc: "Tracks actor, action, IP address, and user agent with 1-click compliance CSV downloads." },
  { title: "API Keys & Rate Limiting", desc: "Per-tenant throttling, X-Request-Id tracing, and secure scoped API key authentication." },
  { title: "Production Observability", desc: "Health probes, /api/metrics telemetry, security headers, and graceful SIGTERM shutdown." },
];

export default function LandingPage() {
  const [contactOpen, setContactOpen] = useState(false);
  return (
    <div className="min-h-screen bg-[#07090e] text-slate-100 selection:bg-emerald-500/30">
      <header className="max-w-6xl mx-auto px-6 py-5 flex items-center justify-between border-b border-white/10">
        <div className="flex items-center gap-2.5">
          <img src={logoImg} alt="TenantOS" className="h-9 w-9 rounded-lg object-cover ring-1 ring-purple-400/30" />
          <span className="font-semibold tracking-tight text-white">TenantOS</span>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/subscription" className="text-sm text-slate-300 hover:text-white">Pricing</Link>
          <button onClick={() => setContactOpen(true)} className="text-sm text-slate-300 hover:text-white">Support</button>
          <Link to="/login" className="px-4 py-1.5 rounded-lg text-sm font-medium border border-white/15 bg-white/5 hover:bg-white/10">Sign In</Link>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-20">
        <div className="max-w-3xl">
          <span className="inline-block px-3 py-1 rounded-full text-xs border border-emerald-500/30 bg-emerald-500/10 text-emerald-300 mb-5">
            B2B Multi-Tenant SaaS Architecture
          </span>
          <h1 className="text-4xl sm:text-6xl font-bold tracking-tight text-white leading-tight">
            One platform. Isolated tenants. <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-300 to-cyan-400">Production-grade billing.</span>
          </h1>
          <p className="mt-5 text-base sm:text-lg text-slate-400 leading-relaxed">
            TenantOS delivers database-isolated workspaces, real-time usage metering, automated subscription enforcement, enterprise audit logs, and a dual-mode payment engine built for scale.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link to="/login" className="px-6 py-3 rounded-xl text-sm font-semibold bg-emerald-500 hover:bg-emerald-400 text-slate-950 transition">
              Sign In to Workspace →
            </Link>
            <Link to="/subscription" className="px-6 py-3 rounded-xl text-sm font-medium border border-white/15 bg-white/5 hover:bg-white/10 text-white transition">
              View Plans & Pricing
            </Link>
          </div>
        </div>

        <section className="mt-20 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {FEATURES.map((f) => (
            <div key={f.title} className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 hover:border-emerald-500/30 transition">
              <h3 className="text-base font-semibold text-white">{f.title}</h3>
              <p className="mt-2 text-sm text-slate-400 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </section>
      </main>

      <footer className="max-w-6xl mx-auto px-6 py-8 border-t border-white/10 text-xs text-slate-500 flex flex-wrap justify-between gap-2">
        <span>TenantOS — Multi-Tenant B2B SaaS</span>
        <span>Express · MongoDB · React · Vite</span>
        <button onClick={() => setContactOpen(true)} className="text-emerald-400 hover:underline">Contact Support</button>
      </footer>
      <ContactSupportModal open={contactOpen} onClose={() => setContactOpen(false)} />
    </div>
  );
}
