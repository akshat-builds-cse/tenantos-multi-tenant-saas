import React from "react";

export function ProjectSkeletonCards({ count = 3 }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="rounded-xl border border-slate-200 bg-white p-4 animate-pulse">
          <div className="h-4 w-44 rounded bg-slate-200 mb-2" />
          <div className="h-3 w-72 rounded bg-slate-100" />
        </div>
      ))}
    </div>
  );
}

export function SoftDeleteModal({ open, name, onCancel, onConfirm }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={onCancel}>
      <div className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-2xl space-y-3" onClick={(e) => e.stopPropagation()}>
        <h3 className="text-base font-semibold text-slate-900">Delete project?</h3>
        <p className="text-xs text-slate-600">Are you sure you want to delete <strong>{name}</strong>? This action cannot be undone.</p>
        <div className="flex justify-end gap-2 pt-2">
          <button onClick={onCancel} className="px-3 py-1.5 rounded-lg text-xs border border-slate-300 text-slate-700 hover:bg-slate-100">Cancel</button>
          <button onClick={onConfirm} className="px-3 py-1.5 rounded-lg text-xs font-medium bg-rose-600 text-white hover:bg-rose-700">Yes, Delete</button>
        </div>
      </div>
    </div>
  );
}

export function AssigneeAvatars({ members = ["AM", "PS", "RK"] }) {
  const colors = ["bg-indigo-600", "bg-emerald-600", "bg-cyan-600", "bg-amber-600"];
  return (
    <div className="flex -space-x-2">
      {members.map((m, i) => (
        <span key={m + i} title={m} className={`h-6 w-6 rounded-full ${colors[i % colors.length]} text-white text-[10px] font-semibold flex items-center justify-center ring-2 ring-white`}>
          {m}
        </span>
      ))}
    </div>
  );
}

export function ProjectSortSelect({ value, onChange }) {
  return (
    <select value={value} onChange={(e) => onChange(e.target.value)} className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs text-slate-700">
      <option value="newest">Sort: Newest</option>
      <option value="oldest">Sort: Oldest</option>
      <option value="name">Sort: Name (A–Z)</option>
    </select>
  );
}
