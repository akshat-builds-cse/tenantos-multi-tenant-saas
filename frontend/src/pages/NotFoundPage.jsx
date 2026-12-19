import React from "react";
import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-[#07090e] text-slate-100 flex items-center justify-center p-6">
      <div className="max-w-md w-full rounded-2xl border border-white/10 bg-white/[0.03] p-8 text-center">
        <p className="text-xs font-mono text-emerald-400">ERROR 404</p>
        <h1 className="mt-2 text-2xl font-bold text-white">Page not found</h1>
        <p className="mt-2 text-sm text-slate-400">This route doesn't exist in TenantOS.</p>
        <div className="mt-6 flex justify-center gap-3">
          <Link to="/" className="px-4 py-2 rounded-lg text-sm font-medium bg-emerald-500 hover:bg-emerald-400 text-slate-950">Go Home</Link>
          <Link to="/projects" className="px-4 py-2 rounded-lg text-sm border border-white/15 bg-white/5 hover:bg-white/10">Open Workspace</Link>
        </div>
      </div>
    </div>
  );
}
