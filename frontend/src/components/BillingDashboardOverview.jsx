import BillingIntelligencePanel from "./BillingIntelligencePanel";
import EventReplayPanel from "./EventReplayPanel";
import ProjectCostEstimatorPanel from "./ProjectCostEstimatorPanel";
import UsageEventHistoryPanel from "./UsageEventHistoryPanel";
import ApiPlaygroundPanel from "./ApiPlaygroundPanel";
import SandboxSimulatorPanel from "./SandboxSimulatorPanel";
import BillingReconciliationPanel from "./BillingReconciliationPanel";
import Phase3IntelligencePanel from "./Phase3IntelligencePanel";
import SystemHealthMonitor from "./SystemHealthMonitor";
import WhiteLabelPanel from "./WhiteLabelPanel";
import WorkflowAutomationPanel from "./WorkflowAutomationPanel";
import ChurnPredictionPanel from "./ChurnPredictionPanel";
import SmartUsageMonitor from "./SmartUsageMonitor";
import AiBillingAssistant from "./AiBillingAssistant";
import NotificationCenterPanel from "./NotificationCenterPanel";
import SecurityDashboardWidgets from "./SecurityDashboardWidgets";
import AdvancedBillingTools from "./AdvancedBillingTools";
import IntegrationHub from "./IntegrationHub";
import InvoicePreviewModal from "./InvoicePreviewModal";
import React, { useMemo, useState } from "react";

const DEFAULT_INVOICES = [
  { id: "INV-2026-104", date: "2026-12-15", customer: "Acme Corp", dueDate: "2026-12-22", amount: 276, currency: "USD", status: "Paid" },
  { id: "INV-2026-103", date: "2026-12-10", customer: "Nova Labs", dueDate: "2026-12-17", amount: 29, currency: "USD", status: "Pending" },
  { id: "INV-2026-102", date: "2026-11-28", customer: "Orbit Tech", dueDate: "2026-12-05", amount: 99, currency: "USD", status: "Overdue" },
  { id: "INV-2026-101", date: "2026-11-18", customer: "Vertex AI", dueDate: "2026-11-25", amount: 276, currency: "USD", status: "Paid" },
  { id: "INV-2026-100", date: "2026-11-05", customer: "Pulse SaaS", dueDate: "2026-11-12", amount: 29, currency: "USD", status: "Failed" },
];

const MONTHLY_DATA = [
  { month: "Jul", revenue: 1240, usage: 62 },
  { month: "Aug", revenue: 1680, usage: 74 },
  { month: "Sep", revenue: 2150, usage: 81 },
  { month: "Oct", revenue: 2690, usage: 88 },
  { month: "Nov", revenue: 3120, usage: 93 },
  { month: "Dec", revenue: 3840, usage: 97 },
];

const DEFAULT_AUDIT = [
  { time: "2026-12-18 17:42", actor: "owner@acme.io", action: "BILLING_CHECKOUT", target: "Pro Annual", ipAddress: "103.21.244.12", userAgent: "Chrome/131 Windows" },
  { time: "2026-12-18 16:15", actor: "admin@acme.io", action: "PROJECT_CREATED", target: "Core API v2", ipAddress: "103.21.244.12", userAgent: "Chrome/131 Windows" },
  { time: "2026-12-17 19:08", actor: "owner@nova.io", action: "API_KEY_ROTATED", target: "sk_live_...9a2f", ipAddress: "49.36.118.44", userAgent: "Edge/131 Windows" },
];

const STATUS_STYLE = {
  Paid: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  Pending: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  Overdue: "bg-orange-500/15 text-orange-300 border-orange-500/30",
  Failed: "bg-rose-500/15 text-rose-300 border-rose-500/30",
};

function downloadCsv(filename, headers, rows) {
  const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const csv = [headers.map(esc).join(","), ...rows.map((r) => r.map(esc).join(","))].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export default function BillingDashboardOverview({ invoices = DEFAULT_INVOICES, auditLogs = DEFAULT_AUDIT }) {
  const [metric, setMetric] = useState("revenue");
  const [hovered, setHovered] = useState(null);
  const [selectedInvoice, setSelectedInvoice] = useState(null);

  const stats = useMemo(() => {
    const paid = invoices.filter((i) => i.status === "Paid").reduce((s, i) => s + Number(i.amount || 0), 0);
    const outstanding = invoices.filter((i) => i.status !== "Paid").reduce((s, i) => s + Number(i.amount || 0), 0);
    return { totalRevenue: paid + 3288, mrr: 3200, activeSubs: 37, outstanding };
  }, [invoices]);

  const maxVal = useMemo(() => Math.max(...MONTHLY_DATA.map((d) => (metric === "revenue" ? d.revenue : d.usage)), 1), [metric]);

  const handleExportInvoices = () => {
    downloadCsv(
      "tenantos-invoices.csv",
      ["Invoice ID", "Date", "Customer", "Due Date", "Amount", "Currency", "Status"],
      invoices.map((i) => [i.id, i.date, i.customer, i.dueDate, i.amount, i.currency, i.status])
    );
  };

  const handleExportAudit = () => {
    downloadCsv(
      "tenantos-audit-logs.csv",
      ["Timestamp", "Actor", "Action", "Target", "IP Address", "User Agent"],
      auditLogs.map((l) => [l.time || l.createdAt, l.actor || l.userId, l.action, l.target || l.resource, l.ipAddress || "", l.userAgent || ""])
    );
  };

  const kpis = [
    { label: "Total Revenue", value: `$${stats.totalRevenue.toLocaleString()}`, sub: "+18.4% vs last month" },
    { label: "Recurring Revenue (MRR)", value: `$${stats.mrr.toLocaleString()}`, sub: "Monthly + Annualized" },
    { label: "Active Subscriptions", value: stats.activeSubs, sub: "94% retention rate" },
    { label: "Outstanding Invoices", value: `$${stats.outstanding.toLocaleString()}`, sub: "Pending / Overdue" },
  ];

  return (
    <div className="space-y-6 text-slate-100 bg-[#0b0f19] rounded-2xl p-6 border border-slate-800 shadow-2xl">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((k) => (
          <div key={k.label} className="rounded-xl border border-white/10 bg-white/[0.03] p-4 backdrop-blur-md">
            <p className="text-xs text-slate-400">{k.label}</p>
            <p className="mt-1 text-2xl font-semibold text-white">{k.value}</p>
            <p className="mt-1 text-xs text-emerald-400">{k.sub}</p>
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-white/10 bg-white/[0.03] p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h3 className="text-base font-semibold text-white">Revenue & Usage Overview</h3>
            <p className="text-xs text-slate-400">6-month tenant trend (hover bars for exact values)</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button onClick={() => setMetric("revenue")} className={`px-3 py-1.5 rounded-lg text-xs border ${metric === "revenue" ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40" : "border-white/10 text-slate-400"}`}>Revenue ($)</button>
            <button onClick={() => setMetric("usage")} className={`px-3 py-1.5 rounded-lg text-xs border ${metric === "usage" ? "bg-cyan-500/20 text-cyan-300 border-cyan-500/40" : "border-white/10 text-slate-400"}`}>API Usage (%)</button>
            <button onClick={handleExportAudit} className="px-3 py-1.5 rounded-lg text-xs border border-white/15 bg-white/5 hover:bg-white/10 text-slate-200">Export Audit CSV</button>
          </div>
        </div>
        <div className="grid grid-cols-6 gap-3 items-end h-44 pt-6">
          {MONTHLY_DATA.map((d) => {
            const val = metric === "revenue" ? d.revenue : d.usage;
            const pct = Math.max(12, Math.round((val / maxVal) * 100));
            return (
              <div key={d.month} onMouseEnter={() => setHovered(d.month)} onMouseLeave={() => setHovered(null)} className="flex flex-col items-center h-full justify-end relative">
                {hovered === d.month && (
                  <div className="absolute -top-2 px-2 py-0.5 rounded bg-slate-900 border border-white/15 text-[11px] text-white whitespace-nowrap">
                    {metric === "revenue" ? `$${val.toLocaleString()}` : `${val}%`}
                  </div>
                )}
                <div className={`w-full max-w-[44px] rounded-t-lg transition-all duration-200 ${metric === "revenue" ? "bg-gradient-to-t from-emerald-600/70 to-emerald-300/90" : "bg-gradient-to-t from-cyan-600/70 to-cyan-300/90"}`} style={{ height: `${pct}%` }} />
                <span className="mt-2 text-xs text-slate-400">{d.month}</span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="rounded-xl border border-white/10 bg-white/[0.03] p-5 overflow-x-auto">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h3 className="text-base font-semibold text-white">Invoices</h3>
          <button onClick={handleExportInvoices} className="px-3 py-1.5 rounded-lg text-xs font-medium bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/40 text-emerald-200">
            Download Invoices CSV
          </button>
        </div>
        <table className="w-full text-sm text-left min-w-[600px]">
          <thead className="text-xs text-slate-400 border-b border-white/10">
            <tr>
              <th className="py-2 pr-4">Invoice</th>
              <th className="py-2 pr-4">Date</th>
              <th className="py-2 pr-4">Customer</th>
              <th className="py-2 pr-4">Due Date</th>
              <th className="py-2 pr-4">Amount</th>
              <th className="py-2 pr-4">Status</th>
              <th className="py-2 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {invoices.map((inv) => (
              <tr key={inv.id} className="hover:bg-white/[0.02]">
                <td className="py-2.5 pr-4 font-mono text-xs text-slate-200">{inv.id}</td>
                <td className="py-2.5 pr-4 text-slate-400">{inv.date}</td>
                <td className="py-2.5 pr-4 text-slate-200">{inv.customer}</td>
                <td className="py-2.5 pr-4 text-slate-400">{inv.dueDate}</td>
                <td className="py-2.5 pr-4 font-medium text-white">${inv.amount}.00 {inv.currency}</td>
                <td className="py-2.5 pr-4">
                  <span className={`px-2 py-0.5 rounded-full text-xs border ${STATUS_STYLE[inv.status] || STATUS_STYLE.Pending}`}>{inv.status}</span>
                </td>
                <td className="py-2.5 text-right">
                  <button onClick={() => setSelectedInvoice(inv)} className="text-xs text-cyan-300 hover:underline">View / Print</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <NotificationCenterPanel />
      <SecurityDashboardWidgets />
      <AdvancedBillingTools />
      <IntegrationHub />
      <InvoicePreviewModal invoice={selectedInvoice} onClose={() => setSelectedInvoice(null)} />
    </div>
  );
}
