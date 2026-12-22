import { useState } from "react";

const INIT_ENDPOINTS = [
  { id: "ep_1", url: "https://tenantos.vercel.app/api/webhooks/stripe", events: 6 },
  { id: "ep_2", url: "https://billing.alpha-corp.internal/hooks", events: 14 },
];

const INIT_EVENTS = [
  { id: "evt_1QkJ2X9A01", type: "invoice.payment_failed", status: "Pending", code: 403, time: "4:01:45 PM", origin: "Dec 20, 2026, 4:00 PM", source: "Billing Engine", version: "2026-12-01", desc: "Auto-charge failed for Alpha Corp monthly renewal.", nextRetry: "in 4 hours", endpointId: "ep_1", payload: { id: "evt_1QkJ2X9A01", tenant: "alpha-corp", amount_inr: 2436, attempt: 2 } },
  { id: "evt_1QkJ2X9A02", type: "customer.subscription.updated", status: "Delivered", code: 200, time: "3:30:45 PM", origin: "Dec 20, 2026, 3:30 PM", source: "Dashboard →", version: "2026-12-01", desc: "Plan upgraded from Starter to Pro Growth (30d).", nextRetry: "—", endpointId: "ep_1", payload: { id: "evt_1QkJ2X9A02", tenant: "alpha-corp", plan: "pro-growth", cycle: "monthly" } },
  { id: "evt_1QkJ2X9A03", type: "invoice.paid", status: "Delivered", code: 200, time: "3:28:12 PM", origin: "Dec 20, 2026, 3:28 PM", source: "Sandbox Pay", version: "2026-12-01", desc: "Invoice INV-2026-1042 settled with 18% GST.", nextRetry: "—", endpointId: "ep_1", payload: { id: "evt_1QkJ2X9A03", invoice: "INV-2026-1042", gst_pct: 18, total_inr: 2436 } },
  { id: "evt_1QkJ2X9A04", type: "tenant.quota.warning", status: "Failed", code: 500, time: "2:55:04 PM", origin: "Dec 20, 2026, 2:55 PM", source: "Usage Monitor", version: "2026-12-01", desc: "Beta Labs reached 84% of monthly API quota.", nextRetry: "in 30 mins", endpointId: "ep_2", payload: { id: "evt_1QkJ2X9A04", tenant: "beta-labs", usage_pct: 84, threshold: 80 } },
];

export default function WebhookWorkbenchPanel() {
  const [endpoints, setEndpoints] = useState(INIT_ENDPOINTS);
  const [activeEp, setActiveEp] = useState("ep_1");
  const [events, setEvents] = useState(INIT_EVENTS);
  const [selectedId, setSelectedId] = useState("evt_1QkJ2X9A01");
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [newUrl, setNewUrl] = useState("");
  const [adding, setAdding] = useState(false);
  const [copied, setCopied] = useState(false);

  const visibleEvents = events.filter((e) => {
    const matchEp = e.endpointId === activeEp;
    const matchQ = e.id.toLowerCase().includes(query.toLowerCase()) || e.type.toLowerCase().includes(query.toLowerCase());
    const matchS = statusFilter === "All" || e.status === statusFilter;
    return matchEp && matchQ && matchS;
  });

  const selected = events.find((e) => e.id === selectedId) || visibleEvents[0] || events[0];

  const handleResend = (evtId) => {
    setEvents((prev) =>
      prev.map((e) =>
        e.id === evtId ? { ...e, status: "Delivered", code: 200, nextRetry: "—" } : e
      )
    );
  };

  const handleAddEndpoint = () => {
    if (!newUrl.trim()) return;
    const id = `ep_${Date.now()}`;
    setEndpoints((prev) => [...prev, { id, url: newUrl.trim(), events: 3 }]);
    setActiveEp(id);
    setNewUrl("");
    setAdding(false);
  };

  const copyId = (text) => {
    navigator.clipboard?.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1200);
  };

  const badgeClass = (s) =>
    s === "Delivered"
      ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
      : s === "Failed"
      ? "bg-rose-500/15 text-rose-300 border-rose-500/30"
      : "bg-amber-500/15 text-amber-300 border-amber-500/30";

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-800 bg-[#0d1117] text-slate-100 shadow-2xl">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-[#111827] px-4 py-2.5 text-xs">
        <div className="flex items-center gap-3 font-semibold">
          <span className="text-indigo-400">Webhooks Workbench</span>
          <span className="rounded-full border border-amber-500/40 bg-amber-500/10 px-2 py-0.5 text-[10px] text-amber-300">
            Test Mode · Demo Data
          </span>
        </div>
        <span className="font-mono text-[11px] text-slate-400">HMAC-SHA256 Verified</span>
      </div>

      <div className="grid min-h-[420px] grid-cols-1 lg:grid-cols-12">
        <aside className="flex flex-col justify-between border-b border-slate-800 p-3 lg:col-span-3 lg:border-b-0 lg:border-r">
          <div>
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-slate-400">Hosted endpoints</p>
            <div className="space-y-2">
              {endpoints.map((ep) => (
                <button
                  key={ep.id}
                  type="button"
                  onClick={() => setActiveEp(ep.id)}
                  className={`w-full rounded-lg border p-2.5 text-left text-xs transition ${activeEp === ep.id ? "border-indigo-500 bg-indigo-500/10 text-indigo-200" : "border-slate-800 bg-slate-900/40 text-slate-300 hover:border-slate-700"}`}
                >
                  <p className="truncate font-mono text-[11px] font-semibold">{ep.url}</p>
                  <p className="mt-1 text-[10px] text-slate-400">Listening for {ep.events} events</p>
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4 border-t border-slate-800 pt-3">
            {adding ? (
              <div className="space-y-2">
                <input
                  value={newUrl}
                  onChange={(e) => setNewUrl(e.target.value)}
                  placeholder="https://your-app.com/webhook"
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white focus:border-indigo-500 focus:outline-none"
                />
                <div className="flex gap-2">
                  <button type="button" onClick={handleAddEndpoint} className="flex-1 rounded-md bg-indigo-600 px-2 py-1 text-xs font-semibold hover:bg-indigo-500">Save</button>
                  <button type="button" onClick={() => setAdding(false)} className="rounded-md border border-slate-700 px-2 py-1 text-xs text-slate-300">Cancel</button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setAdding(true)}
                className="w-full rounded-lg border border-dashed border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-300 hover:border-indigo-500 hover:text-indigo-300"
              >
                + Create new endpoint
              </button>
            )}
          </div>
        </aside>

        <section className="border-b border-slate-800 p-3 lg:col-span-5 lg:border-b-0 lg:border-r">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Find event by ID or type..."
              className="min-w-[140px] flex-1 rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-100 placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
            />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-lg border border-slate-800 bg-slate-950 px-2 py-1.5 text-xs text-slate-200"
            >
              {["All", "Pending", "Delivered", "Failed"].map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            {visibleEvents.length === 0 ? (
              <p className="rounded-lg border border-slate-800 p-4 text-center text-xs text-slate-500">No deliveries for this filter.</p>
            ) : (
              visibleEvents.map((ev) => (
                <button
                  key={ev.id}
                  type="button"
                  onClick={() => setSelectedId(ev.id)}
                  className={`flex w-full items-center justify-between gap-2 rounded-lg border px-2.5 py-2 text-left text-xs transition ${selected?.id === ev.id ? "border-indigo-500 bg-indigo-500/10" : "border-transparent hover:bg-slate-800/60"}`}
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <span className={`rounded border px-1.5 py-0.5 font-mono text-[10px] ${badgeClass(ev.status)}`}>{ev.code}</span>
                    <span className="truncate font-mono text-[11px] font-medium">{ev.type}</span>
                  </div>
                  <span className="shrink-0 text-[10px] text-slate-400">{ev.time}</span>
                </button>
              ))
            )}
          </div>
        </section>

        <section className="p-4 lg:col-span-4">
          {selected && (
            <div className="space-y-4 text-xs">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[11px] font-semibold uppercase text-slate-400">Event details</p>
                  <button
                    type="button"
                    onClick={() => copyId(selected.id)}
                    className="font-mono text-[10px] text-slate-400 hover:text-indigo-300"
                  >
                    {copied ? "Copied ✓" : selected.id}
                  </button>
                </div>
                <div className="mt-1.5 flex items-center gap-2">
                  <h4 className="font-mono text-sm font-bold text-white">{selected.type}</h4>
                  <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${badgeClass(selected.status)}`}>
                    {selected.status}
                  </span>
                </div>
              </div>

              <dl className="grid grid-cols-2 gap-y-2 border-y border-slate-800 py-3 text-[11px]">
                <dt className="text-slate-400">Origin date</dt><dd className="text-slate-200">{selected.origin}</dd>
                <dt className="text-slate-400">Source</dt><dd className="text-indigo-300">{selected.source}</dd>
                <dt className="text-slate-400">API version</dt><dd className="font-mono text-slate-200">{selected.version}</dd>
                <dt className="text-slate-400">Next retry</dt><dd className="text-slate-200">{selected.nextRetry}</dd>
                <dt className="col-span-2 mt-1 text-slate-400">Description</dt>
                <dd className="col-span-2 text-slate-200">{selected.desc}</dd>
              </dl>

              <div className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-900/60 px-3 py-2">
                <span className="font-mono text-[11px] text-slate-300">
                  HTTP {selected.code} · {selected.status}
                </span>
                <button
                  type="button"
                  onClick={() => handleResend(selected.id)}
                  className="rounded-md bg-indigo-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-indigo-500"
                >
                  Resend
                </button>
              </div>

              <div>
                <p className="mb-1 text-[11px] font-semibold text-slate-400">Event data</p>
                <pre className="max-h-36 overflow-auto rounded-lg border border-slate-800 bg-slate-950 p-2.5 font-mono text-[11px] text-emerald-300">
{JSON.stringify(selected.payload, null, 2)}
                </pre>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
