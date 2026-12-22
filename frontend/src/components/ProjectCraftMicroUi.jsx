import React from "react";

export function GhostActivityPulse({ active = false }) {
  if (!active) return null;
  return (
    <span title="Successful action in last 24h" className="relative inline-flex h-2.5 w-2.5">
      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
      <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
    </span>
  );
}

export function getUsageHeatClass(monthlyRequests = 0) {
  const n = Number(monthlyRequests || 0);
  if (n >= 50000) return "border-indigo-400 bg-indigo-50/70";
  if (n >= 10000) return "border-cyan-300 bg-cyan-50/50";
  if (n >= 1000) return "border-slate-300 bg-slate-50/50";
  return "border-slate-200 bg-white";
}

export function SilentPermissionButton({ allowed, permissionLabel = "update", onClick, children, className = "" }) {
  return (
    <span className="relative group inline-block">
      <button
        type="button"
        disabled={!allowed}
        onClick={allowed ? onClick : undefined}
        className={`${className} ${!allowed ? "opacity-45 cursor-not-allowed" : ""}`}
      >
        {children}
      </button>
      {!allowed && (
        <span className="pointer-events-none opacity-0 group-hover:opacity-100 transition absolute -top-8 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md bg-slate-900 text-white text-[10px] px-2 py-1 shadow-lg z-20">
          You need {permissionLabel} permission
        </span>
      )}
    </span>
  );
}

export function RequestCostFootprint({ billableCount = 0, unitPrice = 0.001 }) {
  const est = (Number(billableCount || 0) * Number(unitPrice || 0)).toFixed(2);
  return (
    <p className="text-[11px] text-slate-500">
      This project has generated <strong className="text-slate-700">{Number(billableCount || 0).toLocaleString()}</strong> billable actions this month (~${est} est.)
    </p>
  );
}

export function LastSafeStateBanner({ lastGood, onRestore }) {
  if (!lastGood) return null;
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] text-amber-800">
      <span>Update failed — last safe state: <strong>{lastGood.name}</strong> ({lastGood.status})</span>
      {onRestore && <button type="button" onClick={() => onRestore(lastGood)} className="font-semibold underline">Restore</button>}
    </div>
  );
}

export function TenantBoundaryWhisper() {
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600">
      This project doesn’t exist in your workspace.
    </div>
  );
}

export function ZeroNoiseEmptyState({ onCreate }) {
  return (
    <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 p-10 text-center space-y-3">
      <p className="text-sm font-medium text-slate-800">Your workspace is ready.</p>
      <p className="text-xs text-slate-500">Create the first project to start tracking usage.</p>
      {onCreate && <button type="button" onClick={onCreate} className="mt-1 px-4 py-2 rounded-lg text-xs font-medium bg-indigo-600 text-white hover:bg-indigo-700">+ Create First Project</button>}
    </div>
  );
}

export function SoftBillingAwareness() {
  return (
    <p className="text-[11px] text-slate-400 tracking-wide">
      Project actions are being metered
    </p>
  );
}

export function hasProjectChanged(prev = {}, next = {}) {
  const keys = ["name", "description", "status", "priority", "dueDate"];
  return keys.some((k) => String(prev[k] ?? "").trim() !== String(next[k] ?? "").trim());
}

export function IdempotentFeedbackToast({ changed }) {
  if (changed === null || changed === undefined) return null;
  return (
    <span className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-medium border ${changed ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-slate-100 text-slate-600 border-slate-300"}`}>
      {changed ? "Changes saved" : "No changes detected"}
    </span>
  );
}

export function MicroIsolationProof({ tenantId = "alpha" }) {
  if (import.meta.env.MODE === "production") return null;
  const dbShort = `tenantos_demo_${String(tenantId).toLowerCase().slice(0, 10)}`;
  return (
    <span title="Visible in development mode only" className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[10px] font-mono text-emerald-700">
      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
      DB: {dbShort}
    </span>
  );
}

export function ActionWeightBar({ count = 0, max = 50000 }) {
  const pct = Math.min(100, Math.max(4, Math.round((Number(count || 0) / Math.max(1, max)) * 100)));
  return (
    <div title={`${Number(count || 0).toLocaleString()} billable actions (${pct}% weight)`} className="w-24 h-1.5 rounded-full bg-slate-200 overflow-hidden">
      <div className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-indigo-500" style={{ width: `${pct}%` }} />
    </div>
  );
}

export function getQuietProjectClass(isQuiet = false) {
  return isQuiet ? "opacity-55 saturate-50 transition" : "opacity-100 transition";
}

export function QuietProjectToggle({ quiet = false, onToggle }) {
  return (
    <button type="button" onClick={onToggle} className="px-2 py-0.5 rounded text-[10px] border border-slate-300 text-slate-600 hover:bg-slate-100">
      {quiet ? "Unmute" : "Quiet"}
    </button>
  );
}

export function FirstTouchTimestamp({ createdAt, firstActivityAt }) {
  const fmt = (d) => (d ? new Date(d).toLocaleString("en-IN", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }) : "—");
  return (
    <div className="flex flex-wrap gap-3 text-[11px] text-slate-500">
      <span>Created: <strong className="text-slate-700">{fmt(createdAt)}</strong></span>
      <span>First activity: <strong className="text-slate-700">{firstActivityAt ? fmt(firstActivityAt) : "Not yet"}</strong></span>
    </div>
  );
}

export function PermissionShadowButton({ allowed, reason = "You need permission", onClick, children, className = "" }) {
  return (
    <span className="relative group inline-block">
      <button type="button" disabled={!allowed} onClick={allowed ? onClick : undefined} className={`${className} ${!allowed ? "opacity-40 cursor-not-allowed" : ""}`}>
        {!allowed && <span className="mr-1">🔒</span>}{children}
      </button>
      {!allowed && (
        <span className="pointer-events-none opacity-0 group-hover:opacity-100 transition absolute -top-8 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-slate-900 text-white text-[10px] px-2 py-0.5 z-20">
          {reason}
        </span>
      )}
    </span>
  );
}

export function UsageEchoToast({ show }) {
  if (!show) return null;
  return (
    <div className="fixed bottom-5 right-5 z-50 rounded-full border border-emerald-200 bg-white px-4 py-2 text-[11px] font-medium text-emerald-700 shadow-lg">
      This action was recorded for billing
    </div>
  );
}

export function TenantPulseDot({ tenant = "Alpha" }) {
  return (
    <span title={`${tenant} tenant active & isolated`} className="inline-flex items-center gap-1.5 text-[11px] text-slate-500">
      <span className="relative flex h-2 w-2">
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-60" />
        <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
      </span>
      {tenant} Active
    </span>
  );
}

export function StaleProjectBadge({ updatedAt, days = 14 }) {
  if (!updatedAt) return null;
  const ageDays = (Date.now() - new Date(updatedAt).getTime()) / 86400000;
  if (ageDays < days) return null;
  return (
    <span title={`No activity in ${Math.floor(ageDays)} days`} className="rounded-full bg-slate-100 border border-slate-200 px-2 py-0.5 text-[10px] text-slate-500">
      Inactive
    </span>
  );
}

export function CreateCostAwareness() {
  return (
    <p className="text-[11px] text-slate-400">
      Each action on this project will be metered.
    </p>
  );
}

export function isDuplicateProjectName(projects = [], name = "") {
  const target = String(name || "").trim().toLowerCase();
  if (!target) return false;
  return projects.some((p) => String(p.name || "").trim().toLowerCase() === target);
}

export function SameNameGuardNote({ duplicate }) {
  if (!duplicate) return null;
  return (
    <p className="text-[11px] text-amber-600 font-medium">
      A project with this name already exists in your workspace.
    </p>
  );
}

export function BillableActionCounter({ count = 0 }) {
  return (
    <span className="inline-block rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] text-slate-600">
      Billable actions this month: <strong className="text-slate-900">{Number(count || 0).toLocaleString()}</strong>
    </span>
  );
}
