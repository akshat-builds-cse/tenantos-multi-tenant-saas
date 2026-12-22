import { useState } from "react";

const INIT_MEMBERS = [
  { id: "m1", name: "Akshat Mehta", role: "Owner", dept: "Projects & Billing", initials: "AM", status: "Active" },
  { id: "m2", name: "Workspace Admin", role: "Admin", dept: "Security & APIs", initials: "WA", status: "Active" },
  { id: "m3", name: "Core Developer", role: "Member", dept: "Engineering", initials: "CD", status: "Active" },
  { id: "m4", name: "Audit Observer", role: "Viewer", dept: "Read-Only", initials: "AO", status: "Read-Only" },
];

const MATRIX = [
  { perm: "View Projects & Docs", owner: true, admin: true, member: true, viewer: true },
  { perm: "Create / Edit Projects", owner: true, admin: true, member: true, viewer: false },
  { perm: "Delete Projects", owner: true, admin: true, member: false, viewer: false },
  { perm: "Billing & Invoices", owner: true, admin: true, member: false, viewer: false },
  { perm: "Manage API Keys", owner: true, admin: true, member: false, viewer: false },
  { perm: "Security Audit Logs", owner: true, admin: true, member: false, viewer: false },
  { perm: "Transfer Ownership", owner: true, admin: false, member: false, viewer: false },
];

export default function TeamRbacPro({ role = "owner" }) {
  const [view, setView] = useState("blocks");
  const [members, setMembers] = useState(INIT_MEMBERS);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState("Member");
  const [msg, setMsg] = useState("");

  const handleInvite = (e) => {
    e.preventDefault();
    if (!inviteEmail.trim()) return;
    const label = inviteEmail.split("@")[0].replace(/[._-]/g, " ");
    setMembers((prev) => [
      ...prev,
      {
        id: `m_${Date.now()}`,
        name: label.charAt(0).toUpperCase() + label.slice(1),
        role: inviteRole,
        dept: "Invited",
        initials: label.slice(0, 2).toUpperCase(),
        status: "Pending",
      },
    ]);
    setInviteEmail("");
    setMsg("Invite queued in workspace (Demo Mode).");
    setTimeout(() => setMsg(""), 2500);
  };

  const pill = (ok) =>
    ok ? (
      <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500/20 text-xs font-bold text-emerald-300">✓</span>
    ) : (
      <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-slate-800 text-[10px] text-slate-500">—</span>
    );

  return (
    <div className="rounded-3xl border border-blue-900/50 bg-[#080e1f] p-5 text-slate-100 shadow-2xl">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="text-xl font-bold tracking-tight">Team &amp; RBAC Matrix</h2>
            <span className="rounded-full border border-cyan-500/40 bg-cyan-500/10 px-2.5 py-0.5 text-[10px] font-semibold text-cyan-300">
              Active: {String(role).toUpperCase()}
            </span>
          </div>
          <p className="mt-0.5 text-xs text-slate-400">Tenant-scoped role permissions and member access control</p>
        </div>

        <div className="flex rounded-full border border-slate-700/80 bg-slate-900/70 p-1 text-xs font-semibold">
          {["blocks", "matrix"].map((v) => (
            <button
              key={v}
              type="button"
              onClick={() => setView(v)}
              className={`rounded-full px-3.5 py-1 capitalize transition ${view === v ? "bg-blue-600/40 text-white shadow-inner" : "text-slate-400 hover:text-white"}`}
            >
              {v}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-8">
          <div className="rounded-2xl border border-slate-800 bg-gradient-to-br from-[#101c3a] to-[#0b1328] p-5 shadow-lg">
            <div className="mb-4 flex items-center justify-between">
              <p className="text-sm font-bold text-white">Workspace Members ({members.length})</p>
              <span className="text-[10px] font-semibold text-amber-300">Demo Data</span>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {members.map((m) => (
                <div key={m.id} className="flex items-center justify-between rounded-2xl border border-blue-900/40 bg-[#0d1833]/80 p-3">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-cyan-500 to-blue-600 text-xs font-bold text-white shadow-lg shadow-cyan-500/20">
                      {m.initials}
                    </span>
                    <div>
                      <p className="text-xs font-bold text-white">{m.name}</p>
                      <p className="text-[10px] text-slate-400">{m.role} • {m.dept}</p>
                    </div>
                  </div>
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-[10px] font-bold text-slate-900">✓</span>
                </div>
              ))}
            </div>
          </div>

          <div className={`rounded-2xl border border-slate-800 bg-[#0d152a] p-4 ${view === "blocks" ? "" : "ring-1 ring-cyan-500/40"}`}>
            <p className="mb-3 text-sm font-bold text-white">RBAC Permissions Matrix</p>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-800 text-[10px] uppercase tracking-wider text-slate-400">
                  <tr>
                    <th className="py-2 pr-3">Capability</th>
                    <th className="py-2 text-center">Owner</th>
                    <th className="py-2 text-center">Admin</th>
                    <th className="py-2 text-center">Member</th>
                    <th className="py-2 text-center">Viewer</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {MATRIX.map((row) => (
                    <tr key={row.perm} className="hover:bg-slate-800/30">
                      <td className="py-2.5 pr-3 font-medium text-slate-200">{row.perm}</td>
                      <td className="py-2.5 text-center">{pill(row.owner)}</td>
                      <td className="py-2.5 text-center">{pill(row.admin)}</td>
                      <td className="py-2.5 text-center">{pill(row.member)}</td>
                      <td className="py-2.5 text-center">{pill(row.viewer)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="space-y-4 lg:col-span-4">
          <div className="rounded-2xl border border-blue-900/40 bg-gradient-to-br from-[#122146] to-[#0b1328] p-4">
            <h3 className="text-sm font-bold text-white">Invite Team Member</h3>
            <p className="mt-1 text-[11px] text-slate-400">Assign isolated role access inside this tenant.</p>
            <form onSubmit={handleInvite} className="mt-3 space-y-2 text-xs">
              <input
                type="email"
                required
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                placeholder="teammate@company.com"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
              />
              <select
                value={inviteRole}
                onChange={(e) => setInviteRole(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-slate-200"
              >
                <option>Admin</option>
                <option>Member</option>
                <option>Viewer</option>
              </select>
              <button type="submit" className="w-full rounded-xl bg-white py-2 text-xs font-bold text-slate-950 hover:bg-cyan-100">
                Send Invite
              </button>
            </form>
            {msg && <p className="mt-2 text-[11px] text-emerald-300">{msg}</p>}
          </div>

          <div className="rounded-2xl border border-slate-800 bg-[#0d152a] p-4">
            <p className="text-sm font-bold text-white">Security Coverage</p>
            <p className="mt-1 text-[11px] text-slate-400">RBAC enforcement is 94% complete, Viewer read-only active.</p>
            <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
              <div className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-purple-500 to-cyan-400" style={{ width: "94%" }} />
            </div>
            <div className="mt-1.5 flex justify-between text-[10px] text-slate-500">
              <span>0</span><span>50</span><span className="text-cyan-300 font-bold">94%</span>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-[#0d152a] p-4">
            <p className="mb-2 text-sm font-bold text-white">Role Distribution</p>
            <div className="space-y-1.5 text-xs text-slate-300">
              <div className="flex items-center justify-between"><span className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-cyan-400" />Owner / Admin</span><span className="font-mono font-bold">2</span></div>
              <div className="flex items-center justify-between"><span className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-purple-400" />Members</span><span className="font-mono font-bold">{members.filter((m) => m.role === "Member").length}</span></div>
              <div className="flex items-center justify-between"><span className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-emerald-400" />Viewers</span><span className="font-mono font-bold">{members.filter((m) => m.role === "Viewer").length}</span></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
