import { useState } from "react";

const MONTHS = [
  { m: "Jan", v: 14200 }, { m: "Feb", v: 17600 }, { m: "Mar", v: 19400 },
  { m: "Apr", v: 15100 }, { m: "May", v: 13800 }, { m: "Jun", v: 6400 },
  { m: "Jul", v: 24580 }, { m: "Aug", v: 15900 }, { m: "Sep", v: 21200 },
  { m: "Oct", v: 11800 }, { m: "Nov", v: 17900 }, { m: "Dec", v: 22400 },
];

const WALLETS = [
  { code: "INR", sym: "₹", bal: "18,45,200.00", status: "Active" },
  { code: "USD", sym: "$", bal: "22,678.00", status: "Active" },
  { code: "EUR", sym: "€", bal: "8,940.00", status: "Inactive" },
];

const INVOICES = [
  { id: "INV-2026-1042", org: "Alpha Corp", amt: "$1,299.00", status: "Paid" },
  { id: "INV-2026-1041", org: "Nova SaaS", amt: "$599.00", status: "Pending" },
  { id: "INV-2026-1040", org: "Vertex AI Hub", amt: "$2,499.00", status: "Paid" },
];

const ALERTS = [
  { title: "API Limit Exceeded", desc: "Alpha Corp has exceeded 95% of their monthly API quota", time: "2 hours ago", level: "red" },
  { title: "Storage Warning", desc: "Beta Labs is at 80% storage capacity", time: "5 hours ago", level: "amber" },
];

export default function BillFlowDashboard({ tenantName = "Akshat" }) {
  const [selected, setSelected] = useState("Jul");
  const maxV = Math.max(...MONTHS.map((x) => x.v));
  const activeBar = MONTHS.find((x) => x.m === selected) || MONTHS[6];

  const downloadCsv = () => {
    const rows = ["Month,RevenueUSD", ...MONTHS.map((x) => `${x.m},${x.v}`)];
    const blob = new Blob([rows.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "tenantos-revenue-overview.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="rounded-3xl border border-violet-500/25 bg-[radial-gradient(circle_at_top_left,#1e1445_0%,#0b081b_48%,#070512_100%)] p-6 text-white shadow-sm">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="text-2xl font-bold tracking-tight">Welcome back, {tenantName}</h2>
            <span className="rounded-full border border-amber-500/35 bg-amber-500/15 px-2.5 py-0.5 text-[10px] font-semibold text-amber-200">
              Demo Data
            </span>
          </div>
          <p className="mt-0.5 text-xs text-slate-400">Here&apos;s your TenantOS subscription &amp; billing overview.</p>
        </div>

        <div className="flex items-center gap-2.5">
          <span className="rounded-xl border border-violet-500/25 bg-[#121029]/90 px-3.5 py-2 text-xs font-medium text-slate-300 shadow-sm">
            Dec 20, 2026
          </span>
          <button
            type="button"
            onClick={downloadCsv}
            className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-slate-800"
          >
            ↓ Download Report
          </button>
        </div>
      </div>

      <div className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "Monthly Revenue", val: "$24,580", sub: "vs last month: $21,840", delta: "+12.5%", pos: true },
          { label: "Active Subscriptions", val: "1,247", sub: "vs last month: 1,152", delta: "+8.2%", pos: true },
          { label: "Churn Rate", val: "3.2%", sub: "vs last month: 3.1%", delta: "-2.1%", pos: false },
          { label: "Pending Invoices", val: "$8,420", sub: "23 invoices pending", delta: "+15.3%", pos: true },
        ].map((k) => (
          <div key={k.label} className="rounded-2xl border border-violet-500/25 bg-[#121029]/90 p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-500/20 text-sm font-bold text-violet-300">
                ●
              </span>
              <span className={`text-xs font-bold ${k.pos ? "text-emerald-600" : "text-rose-500"}`}>{k.delta}</span>
            </div>
            <p className="mt-3 text-xs font-medium text-slate-400">{k.label}</p>
            <p className="mt-1 text-2xl font-bold tracking-tight">{k.val}</p>
            <p className="mt-1 text-[11px] text-slate-400">{k.sub}</p>
          </div>
        ))}
      </div>

      <div className="mb-5 grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="rounded-2xl border border-violet-500/25 bg-[#121029]/90 p-4 shadow-sm lg:col-span-4">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-bold">Tenant Wallets</h3>
            <span className="text-xs font-semibold text-violet-300">Multi-Currency</span>
          </div>
          <div className="space-y-3">
            {WALLETS.map((w) => (
              <div key={w.code} className="rounded-xl border border-white/10 bg-[#121029]/80 p-3">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-200">
                  <span>{w.code}</span>
                  <span className={`text-[10px] font-bold ${w.status === "Active" ? "text-emerald-600" : "text-rose-500"}`}>
                    {w.status}
                  </span>
                </div>
                <p className="mt-1 text-lg font-bold tracking-tight">{w.sym}{w.bal}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-violet-500/25 bg-[#121029]/90 p-5 shadow-sm lg:col-span-8">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold">Revenue Overview</h3>
              <p className="text-[11px] text-slate-400">Monthly recurring revenue trend (click any bar)</p>
            </div>
            <div className="rounded-xl border border-violet-500/25 bg-[#121029]/90 px-3 py-1.5 text-xs font-semibold text-slate-200">
              {activeBar.m}: <span className="text-violet-300">${activeBar.v.toLocaleString()}</span>
            </div>
          </div>

          <div className="flex h-56 items-end gap-2.5 px-1 pt-6">
            {MONTHS.map((x) => {
              const isSel = x.m === selected;
              const pct = Math.max(Math.round((x.v / maxV) * 100), 16);
              return (
                <button
                  key={x.m}
                  type="button"
                  onClick={() => setSelected(x.m)}
                  className="group relative flex h-full flex-1 flex-col items-center justify-end gap-2 focus:outline-none"
                >
                  {isSel && (
                    <span className="absolute -top-6 whitespace-nowrap rounded-lg border border-violet-500/25 bg-[#121029]/90 px-2 py-0.5 text-[10px] font-bold text-white shadow-md">
                      ${x.v.toLocaleString()}
                    </span>
                  )}
                  <div
                    className={`w-full rounded-t-xl transition-all duration-200 ${
                      isSel
                        ? "bg-gradient-to-b from-blue-600 to-blue-400 shadow-lg shadow-blue-500/30"
                        : "bg-gradient-to-b from-blue-300/70 to-blue-100/50 hover:from-blue-400/80"
                    }`}
                    style={{ height: `${pct}%` }}
                  />
                  <span className={`text-[11px] ${isSel ? "font-bold text-violet-300" : "text-slate-400"}`}>{x.m}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="rounded-2xl border border-violet-500/25 bg-[#121029]/90 p-4 shadow-sm lg:col-span-5">
          <h3 className="mb-3 text-sm font-bold">Recent Invoices</h3>
          <div className="space-y-2.5">
            {INVOICES.map((inv) => (
              <div key={inv.id} className="flex items-center justify-between rounded-xl border border-white/10 bg-[#121029]/80 px-3 py-2.5 text-xs">
                <div>
                  <p className="font-bold text-slate-100">{inv.id}</p>
                  <p className="text-[11px] text-slate-400">{inv.org}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-white">{inv.amt}</p>
                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${inv.status === "Paid" ? "bg-emerald-100 text-emerald-300" : "bg-amber-100 text-amber-300"}`}>
                    {inv.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-violet-500/25 bg-[#121029]/90 p-4 shadow-sm lg:col-span-7">
          <h3 className="mb-3 text-sm font-bold">Usage Alerts</h3>
          <div className="space-y-2.5">
            {ALERTS.map((a) => (
              <div
                key={a.title}
                className={`rounded-xl border p-3.5 text-xs ${
                  a.level === "red"
                    ? "border-rose-500/30 bg-rose-500/15/80 text-rose-900"
                    : "border-amber-500/30 bg-amber-500/15/80 text-amber-900"
                }`}
              >
                <div className="flex items-center justify-between">
                  <p className="font-bold">{a.title}</p>
                  <span className="text-[10px] opacity-70">{a.time}</span>
                </div>
                <p className="mt-1 text-[11px] opacity-85">{a.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
