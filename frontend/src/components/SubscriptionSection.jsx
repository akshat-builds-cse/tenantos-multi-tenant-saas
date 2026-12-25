import React, { useEffect, useState } from "react";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000";
function mapConfiguredPlan(p) {
  const monthlyUsd = Number(p.monthlyPriceUsd ?? p.monthlyUsd ?? 0);
  const disc = Number(p.annualDiscountPct ?? 20);
  const annualMonthlyUsd = Math.round(monthlyUsd * (1 - disc / 100));
  const calls = Number(p.apiCallLimit ?? 1000).toLocaleString();
  const proj = Number(p.maxProjects ?? 5);
  return {
    id: p.id || p.key,
    name: p.name,
    tagline: p.tagline || "",
    popular: Boolean(p.popular),
    monthlyUsd,
    annualMonthlyUsd,
    annualTotalUsd: annualMonthlyUsd * 12,
    requests: p.requests || `${calls} calls/mo • Max ${proj} projects`,
    features: Array.isArray(p.features) ? p.features : [],
  };
}

const PLANS = [
  { id: "free", name: "Starter Free", tagline: "Evaluation & small sandboxes", monthlyUsd: 0, annualMonthlyUsd: 0, annualTotalUsd: 0, requests: "1,000 calls/mo • Max 5 projects", features: ["Up to 3 members", "Isolated tenant DB", "Kanban workspace"] },
  { id: "pro", name: "Pro Growth", tagline: "For scaling SaaS teams", popular: true, monthlyUsd: 29, annualMonthlyUsd: 23, annualTotalUsd: 276, requests: "50,000 calls/mo • Max 50 projects", features: ["Up to 25 RBAC members", "Tenant API Keys & Audit", "$2/1k overage + CSV Export"] },
  { id: "enterprise", name: "Enterprise Scale", tagline: "High-throughput & compliance", monthlyUsd: 99, annualMonthlyUsd: 79, annualTotalUsd: 948, requests: "500,000 calls/mo • Max 500 projects", features: ["500+ members & SLA", "Full Webhook & Security Log", "$1/1k overage + Priority"] },
];

export default function SubscriptionSection({ billing, usageCount = 0, onSubscribe, onCancel, loading, readOnly = false }) {
  const [livePlans, setLivePlans] = useState(PLANS);
  useEffect(() => {
    let mounted = true;
    fetch(`${API_BASE}/api/public/plans`)
      .then((r) => r.json())
      .then((j) => {
        const list = j?.data?.plans;
        if (mounted && Array.isArray(list) && list.length > 0) {
          setLivePlans(list.map(mapConfiguredPlan));
        }
      })
      .catch(() => {});
    return () => { mounted = false; };
  }, []);

  const currentPlan = billing?.plan || "free";
  const currentCycle = billing?.billingCycle || "monthly";
  const [cycle, setCycle] = useState(currentCycle);
  const [currency, setCurrency] = useState("USD");
  const [checkoutPlan, setCheckoutPlan] = useState(null);
  const [payTab, setPayTab] = useState("card");
  const [cardName, setCardName] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");
  const [upiApp, setUpiApp] = useState("Google Pay (GPay)");
  const [upiId, setUpiId] = useState("");
  const [bankName, setBankName] = useState("");
  const [bankUserId, setBankUserId] = useState("");
  const [coupon, setCoupon] = useState("");
  const [payError, setPayError] = useState("");

  const rate = currency === "INR" ? 84 : 1;
  const sym = currency === "INR" ? "₹" : "$";
  const fmt = (usd) => `${sym}${(usd * rate).toLocaleString()}`;
  const planLimit = currentPlan === "enterprise" ? 500000 : currentPlan === "pro" ? 50000 : 1000;
  const usagePct = Math.min(100, Math.round((usageCount / planLimit) * 100));
  const validUntil = new Date(Date.now() + (cycle === "annual" ? 365 : 30) * 86400000).toLocaleDateString();

  const baseDue = checkoutPlan ? (cycle === "annual" ? checkoutPlan.annualTotalUsd : checkoutPlan.monthlyUsd) : 0;
  const discount = coupon.trim().toUpperCase() === "TENANT20" && baseDue > 0;
  const finalDue = discount ? Math.round(baseDue * 0.8) : baseDue;

  const openCheckout = (p) => {
    if (sessionStorage.getItem("tenantos_authed") !== "true") { window.location.href = "/login"; return; } window.location.href = "/checkout"; };

  const handlePay = async () => {
    if (!checkoutPlan) return;
    setPayError("");
    let methodSuffix = "FREE";
    if (finalDue > 0) {
      if (payTab === "card") {
        const digits = cardNumber.replace(/\D/g, "");
        if (!cardName.trim()) return setPayError("Enter cardholder name.");
        if (digits.length !== 16) return setPayError("Card number must be 16 digits.");
        if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(cardExpiry.trim())) return setPayError("Expiry must be in MM/YY format.");
        if (!/^\d{3,4}$/.test(cardCvv.trim())) return setPayError("CVV must be 3 or 4 digits.");
        methodSuffix = digits.slice(-4);
      } else if (payTab === "upi") {
        if (!/^[a-zA-Z0-9.\-_]{2,}@[a-zA-Z]{2,}$/.test(upiId.trim())) return setPayError("Enter a valid UPI ID (e.g. name@okicici).");
        methodSuffix = "UPI";
      } else {
        if (!bankName) return setPayError("Please select a bank.");
        if (bankUserId.trim().length < 4) return setPayError("Enter Customer ID (min 4 characters).");
        methodSuffix = "BANK";
      }
    }
    await onSubscribe({ plan: checkoutPlan.id, billingCycle: cycle, paymentMethodLast4: methodSuffix });
    setCheckoutPlan(null); setCoupon(""); setCardNumber(""); setCardExpiry(""); setCardCvv(""); setPayError("");
  };

  const inp = { width: "100%", padding: "9px 12px", borderRadius: 8, border: "1px solid #cbd5e1", fontSize: 13, boxSizing: "border-box" };

  return (
    <div style={{ marginBottom: 24 }}>
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 12, padding: "18px 22px", borderRadius: 14, border: "1px solid #e2e8f0", background: "#fff", color: "#0f172a", boxShadow: "0 8px 24px rgba(15,23,42,0.08)", marginBottom: 18 }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <strong style={{ fontSize: 16 }}>Active Subscription: {currentPlan.toUpperCase()} ({currentCycle})</strong>
            <span style={{ fontSize: 12, padding: "2px 10px", borderRadius: 999, background: billing?.subscriptionStatus === "canceled" ? "#fee2e2" : "#dcfce7", color: billing?.subscriptionStatus === "canceled" ? "#991b1b" : "#166534", fontWeight: 700 }}>{(billing?.subscriptionStatus || "active").toUpperCase()}</span>
          </div>
          <div style={{ fontSize: 13, color: "#475569", marginTop: 4 }}>Method: {billing?.paymentMethodLast4 || "FREE"} | {billing?.currentPeriodEnd ? `Valid Until: ${new Date(billing.currentPeriodEnd).toLocaleDateString()}` : "Auto-renew enabled"}</div>
        </div>
        {!readOnly && currentPlan !== "free" && billing?.subscriptionStatus !== "canceled" && (
          <button type="button" onClick={onCancel} disabled={loading} style={{ padding: "8px 14px", borderRadius: 8, border: "1px solid #ef4444", background: "transparent", color: "#ef4444", cursor: "pointer", fontWeight: 600 }}>Cancel Auto-Renew</button>
        )}
      </div>

      {usagePct >= 80 && <div style={{ padding: "12px 16px", borderRadius: 10, background: "#fef3c7", color: "#92400e", marginBottom: 16, fontSize: 13, fontWeight: 600 }}>Quota Alert: {usagePct}% ({usageCount.toLocaleString()} / {planLimit.toLocaleString()}) API calls used.</div>}

      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16, flexWrap: "wrap", gap: 10 }}>
        <h3 style={{ margin: 0, color: "inherit" }}>Choose Your Subscription Plan</h3>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <div style={{ display: "inline-flex", padding: 3, borderRadius: 9, border: "1px solid #cbd5e1", background: "#fff" }}>
            {["USD", "INR"].map((c) => (
              <button key={c} type="button" onClick={() => setCurrency(c)} style={{ padding: "5px 11px", borderRadius: 7, border: "none", cursor: "pointer", fontWeight: 700, fontSize: 12, background: currency === c ? "#0f172a" : "transparent", color: currency === c ? "#fff" : "#334155" }}>{c === "USD" ? "$ USD" : "₹ INR"}</button>
            ))}
          </div>
          <div style={{ display: "inline-flex", padding: 4, borderRadius: 10, border: "1px solid #cbd5e1", background: "#fff" }}>
            <button type="button" onClick={() => setCycle("monthly")} style={{ padding: "6px 14px", borderRadius: 8, border: "none", cursor: "pointer", fontWeight: 600, background: cycle === "monthly" ? "#4f46e5" : "transparent", color: cycle === "monthly" ? "#fff" : "#334155" }}>Monthly (30d)</button>
            <button type="button" onClick={() => setCycle("annual")} style={{ padding: "6px 14px", borderRadius: 8, border: "none", cursor: "pointer", fontWeight: 600, background: cycle === "annual" ? "#4f46e5" : "transparent", color: cycle === "annual" ? "#fff" : "#334155" }}>Annual — 365d (Save 20%)</button>
          </div>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 18 }}>
        {livePlans.map((p) => {
          const isCurrent = currentPlan === p.id && currentCycle === cycle;
          return (
            <div key={p.id} style={{ padding: 22, borderRadius: 16, border: p.popular ? "2px solid #4f46e5" : "1px solid #e2e8f0", background: "#fff", color: "#0f172a", boxShadow: p.popular ? "0 18px 40px rgba(79,70,229,0.2)" : "0 6px 20px rgba(15,23,42,0.06)", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <strong style={{ fontSize: 18 }}>{p.name}</strong>
                  {p.popular && <span style={{ fontSize: 11, padding: "3px 9px", borderRadius: 999, background: "#4f46e5", color: "#fff", fontWeight: 700 }}>POPULAR</span>}
                </div>
                <p style={{ fontSize: 13, color: "#64748b", marginTop: 4 }}>{p.tagline}</p>
                <div style={{ margin: "14px 0" }}>
                  <span style={{ fontSize: 32, fontWeight: 800 }}>{fmt(cycle === "annual" ? p.annualTotalUsd : p.monthlyUsd)}</span>
                  <span style={{ fontSize: 13, color: "#64748b" }}>{cycle === "annual" ? " / year" : " / month"}</span>
                  {cycle === "annual" && p.annualTotalUsd > 0 && <div style={{ fontSize: 12, color: "#16a34a", fontWeight: 700 }}>Save {fmt(p.monthlyUsd * 12 - p.annualTotalUsd)}/yr — just {fmt(p.annualMonthlyUsd)}/mo</div>}
                  {cycle === "monthly" && p.monthlyUsd > 0 && <div style={{ fontSize: 12, color: "#64748b" }}>Billed monthly • Cancel anytime</div>}
                </div>
                <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 10 }}>{p.requests}</div>
                <ul style={{ paddingLeft: 18, margin: 0, fontSize: 13, lineHeight: 1.75 }}>{p.features.map((f) => <li key={f}>{f}</li>)}</ul>
              </div>
              <button type="button" disabled={isCurrent || loading || readOnly} onClick={() => openCheckout(p)} style={{ marginTop: 18, width: "100%", padding: "11px 14px", borderRadius: 10, border: "none", cursor: isCurrent || readOnly ? "default" : "pointer", fontWeight: 700, background: isCurrent ? "#cbd5e1" : p.popular ? "linear-gradient(135deg,#4f46e5,#6366f1)" : "#0f172a", color: isCurrent ? "#334155" : "#fff" }}>{isCurrent ? "Current Plan ✓" : readOnly ? "Owner Only" : `Subscribe (${cycle})`}</button>
            </div>
          );
        })}
      </div>

      {Array.isArray(billing?.history) && billing.history.length > 0 && (
        <div style={{ marginTop: 20, padding: 18, borderRadius: 14, border: "1px solid #e2e8f0", background: "#fff", color: "#0f172a" }}>
          <strong style={{ fontSize: 14 }}>Recent Subscription & Payment History</strong>
          <div style={{ overflowX: "auto", marginTop: 10 }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
              <thead><tr style={{ textAlign: "left", borderBottom: "1px solid #e2e8f0" }}><th style={{ padding: 6 }}>Date</th><th style={{ padding: 6 }}>Plan</th><th style={{ padding: 6 }}>Cycle</th><th style={{ padding: 6 }}>Amount</th><th style={{ padding: 6 }}>Event</th></tr></thead>
              <tbody>{billing.history.map((h, i) => (<tr key={i} style={{ borderBottom: "1px solid #f1f5f9" }}><td style={{ padding: 6 }}>{new Date(h.createdAt).toLocaleDateString()}</td><td style={{ padding: 6, fontWeight: 700 }}>{String(h.plan).toUpperCase()}</td><td style={{ padding: 6 }}>{h.billingCycle}</td><td style={{ padding: 6 }}>{fmt(h.amountUsd)}</td><td style={{ padding: 6, color: "#475569" }}>{h.eventType}</td></tr>))}</tbody>
            </table>
          </div>
        </div>
      )}

      {checkoutPlan && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(2,6,23,0.78)", backdropFilter: "blur(6px)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 9999, padding: 16 }}>
          <div style={{ width: "100%", maxWidth: 460, background: "#fff", color: "#0f172a", borderRadius: 18, padding: 24, boxShadow: "0 25px 60px rgba(0,0,0,0.45)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
              <h3 style={{ margin: 0 }}>TenantOS Payment Gateway</h3>
              <span style={{ fontSize: 11, padding: "3px 8px", borderRadius: 999, background: "#dcfce7", color: "#166534", fontWeight: 700 }}>{billing?.mode === "stripe" ? "LIVE STRIPE" : "SANDBOX"}</span>
            </div>
            <div style={{ padding: 12, borderRadius: 12, background: "#f8fafc", fontSize: 13, marginBottom: 12, lineHeight: 1.6 }}>
              <div><strong>Pay To:</strong> TenantOS Cloud Inc.</div>
              <div><strong>Plan:</strong> {checkoutPlan.name} ({cycle === "annual" ? "365 Days" : "30 Days"}) • <strong>Valid Until:</strong> {validUntil}</div>
              <div style={{ fontSize: 17, marginTop: 4 }}><strong>Total: {fmt(finalDue)}</strong> {discount && <span style={{ fontSize: 12, color: "#16a34a" }}>(TENANT20 applied!)</span>}</div>
            </div>
            {payError && <div style={{ padding: "8px 12px", borderRadius: 8, background: "#fee2e2", color: "#991b1b", fontSize: 12, fontWeight: 600, marginBottom: 10 }}>{payError}</div>}
            {finalDue > 0 && (
              <>
                <input value={coupon} onChange={(e) => setCoupon(e.target.value)} placeholder="Promo code (try TENANT20)" style={{ ...inp, marginBottom: 10, fontSize: 12 }} />
                <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
                  {[{ id: "card", label: "Card" }, { id: "upi", label: "UPI App" }, { id: "netbanking", label: "NetBanking" }].map((t) => (
                    <button key={t.id} type="button" onClick={() => { setPayTab(t.id); setPayError(""); }} style={{ flex: 1, padding: "8px 10px", borderRadius: 8, border: payTab === t.id ? "2px solid #4f46e5" : "1px solid #cbd5e1", background: payTab === t.id ? "#eef2ff" : "#fff", color: payTab === t.id ? "#312e81" : "#334155", fontWeight: 700, cursor: "pointer" }}>{t.label}</button>
                  ))}
                </div>
                {payTab === "card" && (
                  <div style={{ display: "grid", gap: 8, marginBottom: 16 }}>
                    <input value={cardName} onChange={(e) => setCardName(e.target.value)} placeholder="Cardholder Name" style={inp} />
                    <input value={cardNumber} onChange={(e) => setCardNumber(e.target.value.replace(/[^\d\s]/g, "").slice(0, 19))} placeholder="16-digit Card Number" style={inp} />
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                      <input value={cardExpiry} onChange={(e) => setCardExpiry(e.target.value.slice(0, 5))} placeholder="MM/YY" style={inp} />
                      <input type="password" value={cardCvv} onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, "").slice(0, 4))} placeholder="CVV" style={inp} />
                    </div>
                  </div>
                )}
                {payTab === "upi" && (
                  <div style={{ display: "grid", gap: 8, marginBottom: 16 }}>
                    <select value={upiApp} onChange={(e) => setUpiApp(e.target.value)} style={inp}><option>Google Pay (GPay)</option><option>PhonePe</option><option>Paytm Business</option></select>
                    <input value={upiId} onChange={(e) => setUpiId(e.target.value)} placeholder="Enter UPI ID (e.g. name@okicici)" style={inp} />
                  </div>
                )}
                {payTab === "netbanking" && (
                  <div style={{ display: "grid", gap: 8, marginBottom: 16 }}>
                    <select value={bankName} onChange={(e) => setBankName(e.target.value)} style={inp}><option value="">-- Select Bank --</option><option>HDFC Corporate Bank</option><option>ICICI Business Banking</option><option>SBI Corporate</option><option>Axis Bank</option></select>
                    <input value={bankUserId} onChange={(e) => setBankUserId(e.target.value)} placeholder="Customer ID / User ID" style={inp} />
                  </div>
                )}
              </>
            )}
            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
              <button type="button" onClick={() => setCheckoutPlan(null)} style={{ padding: "9px 14px", borderRadius: 8, border: "1px solid #cbd5e1", background: "#fff", cursor: "pointer" }}>Cancel</button>
              <button type="button" disabled={loading} onClick={handlePay} style={{ padding: "10px 20px", borderRadius: 9, border: "none", background: "linear-gradient(135deg,#16a34a,#22c55e)", color: "#fff", fontWeight: 700, cursor: "pointer" }}>{loading ? "Processing..." : finalDue === 0 ? "Activate Free Plan" : `Pay ${fmt(finalDue)} via ${payTab.toUpperCase()}`}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
