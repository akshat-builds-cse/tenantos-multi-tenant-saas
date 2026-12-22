import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import logoImg from "../assets/logo.jpeg";

export default function CheckoutPage() {
  const navigate = useNavigate();
  const [interval, setInterval] = useState("annual");
  const [form, setForm] = useState({ name: "", country: "India", address: "", company: "", gstin: "", card: "" });
  const [method, setMethod] = useState("card");
  const [agree, setAgree] = useState(false);
  const [done, setDone] = useState(false);

  const gross = interval === "annual" ? 23999 : 2399;
  const subtotal = Math.round((gross / 1.18) * 100) / 100;
  const tax = Math.round((gross - subtotal) * 100) / 100;
  const renewDate = interval === "annual" ? "Dec 20, 2027" : "Jan 20, 2027";

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!agree) return;
    setDone(true);
    setTimeout(() => navigate("/projects"), 1200);
  };

  return (
    <div className="min-h-screen bg-[#faf9f6] text-slate-900 py-10 px-6">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2.5">
            <img src={logoImg} alt="TenantOS" className="h-8 w-8 rounded-lg object-cover" />
            <span className="font-semibold text-lg">TenantOS Checkout</span>
          </div>
          <button onClick={() => navigate("/subscription")} className="text-xs text-slate-600 hover:underline">← Back to plans</button>
        </div>

        <h1 className="text-2xl font-semibold mb-5">Configure your plan</h1>

        <form onSubmit={handleSubscribe} className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-start">
          <div className="lg:col-span-3 space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { id: "monthly", title: "Pro monthly", price: "₹2,399.00", sub: "Billed monthly" },
                { id: "annual", title: "Pro annual", badge: "Save 17%", price: "₹23,999.00", sub: "Billed yearly" },
              ].map((o) => (
                <button type="button" key={o.id} onClick={() => setInterval(o.id)} className={`text-left rounded-xl p-4 border transition ${interval === o.id ? "border-sky-500 bg-sky-50/70 ring-1 ring-sky-500" : "border-slate-200 bg-white"}`}>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold">{o.title}</span>
                    {o.badge && <span className="text-[10px] px-2 py-0.5 rounded-full bg-sky-100 text-sky-700 font-medium">{o.badge}</span>}
                  </div>
                  <p className="text-sm font-semibold mt-1">{o.price} <span className="text-xs font-normal text-slate-500">(incl. GST)</span></p>
                  <p className="text-[11px] text-slate-500">{o.sub}</p>
                </button>
              ))}
            </div>

            <div className="space-y-3 text-xs">
              <h2 className="text-sm font-semibold">Billing information</h2>
              <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Full name *" className="w-full px-3 py-2.5 rounded-lg border border-slate-300 bg-white" />
              <select value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} className="w-full px-3 py-2.5 rounded-lg border border-slate-300 bg-white">
                <option>India</option><option>United States</option><option>United Kingdom</option><option>Singapore</option>
              </select>
              <input required value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="Address *" className="w-full px-3 py-2.5 rounded-lg border border-slate-300 bg-white" />
              <input value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} placeholder="Business name (optional)" className="w-full px-3 py-2.5 rounded-lg border border-slate-300 bg-white" />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="px-3 py-2.5 rounded-lg border border-slate-300 bg-slate-50 text-slate-600">India (IN GST — 18%)</div>
                <input value={form.gstin} onChange={(e) => setForm({ ...form, gstin: e.target.value.toUpperCase() })} placeholder="22AAAAA0000A1Z5 (optional)" className="px-3 py-2.5 rounded-lg border border-slate-300 bg-white font-mono" />
              </div>
            </div>

            <div className="space-y-3 text-xs">
              <h2 className="text-sm font-semibold">Payment method (Sandbox)</h2>
              <div className="flex gap-2">
                {["card", "upi", "netbanking"].map((m) => (
                  <button type="button" key={m} onClick={() => setMethod(m)} className={`px-3 py-1.5 rounded-lg border capitalize ${method === m ? "bg-slate-900 text-white border-slate-900" : "bg-white border-slate-300 text-slate-700"}`}>{m}</button>
                ))}
              </div>
              <input required value={form.card} onChange={(e) => setForm({ ...form, card: e.target.value })} placeholder={method === "upi" ? "name@upi" : method === "netbanking" ? "Bank Customer ID" : "4242 •••• •••• 4242 (test card)"} className="w-full px-3 py-2.5 rounded-lg border border-slate-300 bg-white font-mono" />
            </div>
          </div>

          <div className="lg:col-span-2 rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-4 sticky top-6">
            <h2 className="text-xl font-semibold">Pro plan</h2>
            <div className="space-y-2 text-xs text-slate-600 border-b border-slate-200 pb-4">
              <div className="flex justify-between"><span>Pro {interval}</span><span>₹{subtotal.toLocaleString("en-IN")}</span></div>
              <div className="flex justify-between"><span>Tax (18% GST)</span><span>₹{tax.toLocaleString("en-IN")}</span></div>
              <div className="flex justify-between text-sm font-semibold text-slate-950 pt-2"><span>Total due today</span><span>₹{gross.toLocaleString("en-IN")}.00</span></div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-[11px] text-slate-600">
              Your subscription will auto-renew on <strong>{renewDate}</strong>. Sandbox mode active — zero real charges.
            </div>
            <label className="flex items-start gap-2 text-[11px] text-slate-600 cursor-pointer">
              <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-0.5" />
              <span>I agree to TenantOS recurring billing terms (demo/test mode) and understand I can cancel anytime.</span>
            </label>
            <button type="submit" disabled={!agree || done} className={`w-full py-2.5 rounded-lg text-sm font-semibold transition ${agree && !done ? "bg-slate-950 text-white hover:bg-slate-800" : "bg-slate-200 text-slate-400 cursor-not-allowed"}`}>
              {done ? "Subscribed! Opening workspace..." : "Subscribe"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
