import React, { useState } from "react";
export default function ContactSupportModal({ open, onClose }) {
  const [form, setForm] = useState({ name: "", email: "", topic: "General Support", message: "" });
  const [sent, setSent] = useState(false);
  if (!open) return null;
  const submit = (e) => {
    e.preventDefault();
    if (!form.email.trim() || !form.message.trim()) return;
    setSent(true);
  };
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4" onClick={onClose}>
      <div className="w-full max-w-md rounded-2xl border border-white/15 bg-[#0b0f19] p-6 text-slate-100 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-semibold text-white">Contact & Support</h3>
            <p className="text-xs text-slate-400">Reach the TenantOS team · support@tenantos.app</p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white text-sm">✕</button>
        </div>
        {sent ? (
          <div className="py-6 text-center space-y-3">
            <p className="text-emerald-300 text-sm font-medium">Thanks! Your message has been received.</p>
            <p className="text-xs text-slate-400">Ticket queued for {form.topic}. We'll reply at {form.email}.</p>
            <button onClick={() => { setSent(false); setForm({ name: "", email: "", topic: "General Support", message: "" }); onClose(); }} className="px-4 py-1.5 rounded-lg text-xs font-medium bg-emerald-500 text-slate-950">Done</button>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-3 text-xs">
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Your Name" className="w-full px-3 py-2 rounded-lg bg-black/40 border border-white/15 text-white" />
            <input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="Work Email *" className="w-full px-3 py-2 rounded-lg bg-black/40 border border-white/15 text-white" />
            <select value={form.topic} onChange={(e) => setForm({ ...form, topic: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-black/40 border border-white/15 text-white">
              <option>General Support</option><option>Billing & Invoices</option><option>Enterprise Sales</option><option>Bug / Security Report</option>
            </select>
            <textarea required rows={3} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="How can we help? *" className="w-full px-3 py-2 rounded-lg bg-black/40 border border-white/15 text-white" />
            <button type="submit" className="w-full py-2 rounded-lg font-semibold bg-emerald-500 hover:bg-emerald-400 text-slate-950">Send Message</button>
          </form>
        )}
      </div>
    </div>
  );
}
