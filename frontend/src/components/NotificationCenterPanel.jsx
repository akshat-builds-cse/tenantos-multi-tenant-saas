import React, { useState } from "react";
const SEED = [
  { id: 1, type: "Subscription Activated", msg: "Pro Annual plan is active.", time: "2m ago", read: false },
  { id: 2, type: "Invoice Generated", msg: "INV-2026-104 ($276 + GST) ready.", time: "18m ago", read: false },
  { id: 3, type: "Webhook Failure Alert", msg: "502 on billing.invoice.paid retry queued.", time: "1h ago", read: false },
  { id: 4, type: "Trial Expiry Reminder", msg: "Trial ends in 3 days for Nova Labs.", time: "3h ago", read: true },
];
export default function NotificationCenterPanel() {
  const [prefs, setPrefs] = useState({ email: true, sms: false, inApp: true });
  const [items, setItems] = useState(SEED);
  const unread = items.filter((i) => !i.read).length;
  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.03] p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <h3 className="text-base font-semibold text-white">Notification Center</h3>
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-500/20 border border-cyan-500/40 text-cyan-200">{unread} unread</span>
        </div>
        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-300">
          {["email", "sms", "inApp"].map((ch) => (
            <label key={ch} className="flex items-center gap-1 cursor-pointer">
              <input type="checkbox" checked={prefs[ch]} onChange={() => setPrefs((p) => ({ ...p, [ch]: !p[ch] }))} />
              {ch === "inApp" ? "In-App" : ch.toUpperCase()}
            </label>
          ))}
          <button onClick={() => setItems((l) => l.map((i) => ({ ...i, read: true })))} className="px-2.5 py-1 rounded border border-white/15 bg-white/5 hover:bg-white/10 text-[11px]">Mark all read</button>
        </div>
      </div>
      <div className="space-y-1.5">
        {items.map((i) => (
          <div key={i.id} className={`flex items-center justify-between px-3 py-2 rounded-lg border text-xs ${i.read ? "bg-black/15 border-white/5 text-slate-400" : "bg-black/30 border-cyan-500/25 text-slate-100"}`}>
            <div><span className="font-semibold text-white">{i.type}:</span> {i.msg}</div>
            <span className="text-[11px] text-slate-400">{i.time}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
