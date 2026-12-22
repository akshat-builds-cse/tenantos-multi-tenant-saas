import React, { useMemo, useState } from "react";
const FAQS = [
  { q: "How do I switch Monthly to Annual?", a: "Go to /subscription, toggle Annual, and confirm checkout. Proration calculates automatically." },
  { q: "How does GST invoice split work?", a: "Intra-state uses CGST 9% + SGST 9%; inter-state applies IGST 18%." },
  { q: "Why did my project creation fail with 402?", a: "You reached your plan maxProjects quota. Upgrade your plan to unlock more projects." },
];
export default function SupportCenterPanel() {
  const [tickets, setTickets] = useState([{ id: "TKT-1001", subject: "Enable Stripe live key", category: "Billing", priority: "High", status: "In Progress", agent: "Priya", file: "", reply: "Sandbox works; awaiting invite key.", rating: 5 }]);
  const [subject, setSubject] = useState("");
  const [category, setCategory] = useState("Billing");
  const [priority, setPriority] = useState("Medium");
  const [fileName, setFileName] = useState("");
  const [faqQ, setFaqQ] = useState("");
  const filteredFaqs = useMemo(() => FAQS.filter((f) => `${f.q} ${f.a}`.toLowerCase().includes(faqQ.toLowerCase())), [faqQ]);
  const addTicket = (e) => {
    e.preventDefault();
    if (!subject.trim()) return;
    setTickets((prev) => [{ id: `TKT-${1001 + prev.length}`, subject, category, priority, status: "Open", agent: "Agent 1", file: fileName, reply: "Awaiting first reply", rating: 0 }, ...prev]);
    setSubject(""); setFileName("");
  };
  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.03] p-5 space-y-4">
      <h3 className="text-base font-semibold text-white">Support Tickets & Knowledge Base</h3>
      <form onSubmit={addTicket} className="grid grid-cols-1 sm:grid-cols-5 gap-2">
        <input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Ticket subject..." className="sm:col-span-2 px-2.5 py-1.5 rounded-lg bg-black/40 border border-white/15 text-xs text-white" />
        <select value={category} onChange={(e) => setCategory(e.target.value)} className="px-2 py-1.5 rounded-lg bg-black/40 border border-white/15 text-xs text-white"><option>Billing</option><option>Technical</option><option>Security</option><option>Account</option></select>
        <select value={priority} onChange={(e) => setPriority(e.target.value)} className="px-2 py-1.5 rounded-lg bg-black/40 border border-white/15 text-xs text-white"><option>Low</option><option>Medium</option><option>High</option></select>
        <button type="submit" className="px-3 py-1.5 rounded-lg text-xs font-medium bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/40 text-emerald-200">Create Ticket</button>
        <input type="file" onChange={(e) => setFileName(e.target.files?.[0]?.name || "")} className="sm:col-span-5 text-[11px] text-slate-400" />
      </form>
      <div className="space-y-1.5">
        {tickets.map((t) => (
          <div key={t.id} className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-lg bg-black/25 border border-white/5 text-xs">
            <div><span className="font-mono text-cyan-300">{t.id}</span> · <span className="font-semibold text-white">{t.subject}</span> <span className="text-slate-400">({t.category} · {t.priority} · Agent: {t.agent})</span>{t.file && <span className="ml-2 text-amber-300">[{t.file}]</span>}</div>
            <div className="flex items-center gap-2"><span className="text-[11px] text-slate-400">{t.reply}</span><span className="px-2 py-0.5 rounded-full text-[10px] border border-white/15 text-slate-200">{t.status}</span><button onClick={() => setTickets((p) => p.map((x) => (x.id === t.id ? { ...x, status: "Resolved", rating: 5 } : x)))} className="text-[10px] text-emerald-300 hover:underline">Resolve ★5</button></div>
          </div>
        ))}
      </div>
      <div className="border-t border-white/10 pt-3 space-y-2">
        <div className="flex items-center justify-between gap-2"><p className="text-xs font-semibold text-slate-200">Knowledge Base / FAQs</p><input value={faqQ} onChange={(e) => setFaqQ(e.target.value)} placeholder="Search FAQs..." className="px-2 py-1 rounded bg-black/40 border border-white/15 text-[11px] text-white" /></div>
        {filteredFaqs.map((f) => (<div key={f.q} className="text-xs px-3 py-2 rounded bg-black/20 border border-white/5"><p className="font-medium text-white">{f.q}</p><p className="text-slate-400 mt-0.5">{f.a}</p></div>))}
      </div>
    </div>
  );
}
