import React, { useState } from "react";
const QUICK = [
  "Is month revenue kitna hai?",
  "Kitne payments failed hue?",
  "Kaunse tenants ka subscription expire hone wala hai?",
];
function replyLocal(q) {
  const t = q.toLowerCase();
  if (t.includes("revenue") || t.includes("mrr")) return "Is month MRR $3,200 hai (ARR: $38,400). Most popular plan: Pro Annual.";
  if (t.includes("fail")) return "Abhi 18 payments failed hain aur 1 pending invoice hai. Dunning retry (Day 1 → 3 → 7) active hai.";
  if (t.includes("expir")) return "Expiring soon: Nova Labs (3 days), Orbit Tech (5 days). Reminders queued hain.";
  if (t.includes("tenant") || t.includes("suspend")) return "1,196 active tenants aur 54 suspended tenants hain (Churn: 2.4%).";
  return "Pooch lo: revenue, failed payments, expiring tenants, ya active/suspended tenants!";
}
export default function AiBillingAssistant() {
  const [input, setInput] = useState("");
  const [msgs, setMsgs] = useState([{ from: "ai", text: "Hi! Main TenantOS AI Billing Assistant hoon. Revenue, failed payments, ya expiring tenants ke baare mein pooch lo." }]);
  const ask = (text) => {
    const q = (text || input).trim();
    if (!q) return;
    setMsgs((m) => [...m, { from: "user", text: q }, { from: "ai", text: replyLocal(q) }]);
    setInput("");
  };
  return (
    <div className="rounded-xl border border-emerald-500/25 bg-white/[0.03] p-5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-base font-semibold text-white">AI Billing Assistant</h3>
        <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300">Live Dashboard Context</span>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {QUICK.map((q) => (
          <button key={q} onClick={() => ask(q)} className="text-[11px] px-2.5 py-1 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300">{q}</button>
        ))}
      </div>
      <div className="max-h-40 overflow-y-auto space-y-1.5 pr-1">
        {msgs.map((m, i) => (
          <div key={i} className={`text-xs px-3 py-2 rounded-lg ${m.from === "user" ? "bg-cyan-500/15 border border-cyan-500/25 text-cyan-100 ml-8" : "bg-black/30 border border-white/10 text-slate-200 mr-8"}`}>{m.text}</div>
        ))}
      </div>
      <form onSubmit={(e) => { e.preventDefault(); ask(); }} className="flex gap-2">
        <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask in English or Hinglish..." className="flex-1 px-3 py-1.5 rounded-lg bg-black/40 border border-white/15 text-xs text-white" />
        <button type="submit" className="px-4 py-1.5 rounded-lg text-xs font-medium bg-emerald-500 hover:bg-emerald-400 text-slate-950">Ask AI</button>
      </form>
    </div>
  );
}
