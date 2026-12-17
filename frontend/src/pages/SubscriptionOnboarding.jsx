import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import SubscriptionSection from "../components/SubscriptionSection.jsx";
import {
  getBillingSummary,
  getUsage,
  checkoutSubscription,
  cancelSubscription,
} from "../api/billing.js";

export default function SubscriptionOnboarding() {
  const navigate = useNavigate();
  const saved = (() => {
    try {
      return JSON.parse(localStorage.getItem("tenantos_session") || "{}");
    } catch {
      return {};
    }
  })();

  const tenantId = saved.tenantId || "alpha";
  const role = saved.role || "owner";

  const [billing, setBilling] = useState(null);
  const [usage, setUsage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState("");

  async function loadData() {
    try {
      const [b, u] = await Promise.all([
        getBillingSummary("", { tenantId, role }),
        getUsage("", { tenantId, role }),
      ]);
      setBilling(b);
      setUsage(u);
    } catch {
      // ignore
    }
  }

  useEffect(() => {
    loadData();
  }, [tenantId, role]);

  async function handleSubscribe(payload) {
    setLoading(true);
    try {
      await checkoutSubscription(payload, { tenantId, role });
      await loadData();
      setToast(`Payment Confirmed! ${payload.plan.toUpperCase()} (${payload.billingCycle}) is now ACTIVE.`);
      setTimeout(() => setToast(""), 5000);
    } finally {
      setLoading(false);
    }
  }

  async function handleCancel() {
    setLoading(true);
    try {
      await cancelSubscription({ tenantId, role });
      await loadData();
      setToast("Auto-renew canceled. Access remains active until period end.");
      setTimeout(() => setToast(""), 4000);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        background:
          "radial-gradient(circle at 15% 10%, rgba(79,70,229,0.22), transparent 40%), radial-gradient(circle at 85% 15%, rgba(16,185,129,0.14), transparent 35%), #0b1120",
        color: "#f8fafc",
        padding: "36px 20px",
      }}
    >
      <div style={{ maxWidth: 1120, margin: "0 auto" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 14,
            marginBottom: 26,
            padding: "20px 24px",
            borderRadius: 16,
            background: "rgba(15, 23, 42, 0.78)",
            border: "1px solid rgba(148, 163, 184, 0.2)",
            backdropFilter: "blur(14px)",
          }}
        >
          <div>
            <span
              style={{
                fontSize: 11,
                fontWeight: 800,
                letterSpacing: "0.06em",
                color: "#a5b4fc",
                background: "rgba(79, 70, 229, 0.25)",
                border: "1px solid rgba(129, 140, 248, 0.4)",
                padding: "4px 12px",
                borderRadius: 999,
              }}
            >
              STEP 2 OF 2 • TENANT SUBSCRIPTION
            </span>
            <h1 style={{ margin: "10px 0 4px", fontSize: 28, color: "#ffffff" }}>
              Select Plan for {tenantId.toUpperCase()} Workspace
            </h1>
            <p style={{ margin: 0, fontSize: 14, color: "#94a3b8" }}>
              Monthly (30 Days) or Annual (365 Days — Save 20%) • Role: <strong style={{ color: "#e2e8f0" }}>{role.toUpperCase()}</strong>
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate("/projects")}
            style={{
              padding: "12px 22px",
              borderRadius: 10,
              border: "1px solid rgba(255,255,255,0.18)",
              background: "linear-gradient(135deg, #4f46e5, #6366f1)",
              color: "#ffffff",
              fontWeight: 700,
              fontSize: 14,
              cursor: "pointer",
              boxShadow: "0 10px 25px rgba(79,70,229,0.4)",
            }}
          >
            Continue to Workspace →
          </button>
        </div>

        {toast && (
          <div
            style={{
              padding: "14px 18px",
              borderRadius: 12,
              background: "rgba(22, 163, 74, 0.2)",
              border: "1px solid rgba(34, 197, 94, 0.5)",
              color: "#86efac",
              fontWeight: 700,
              marginBottom: 18,
            }}
          >
            ✓ {toast}
          </div>
        )}

        <div style={{ color: "#f8fafc" }}>
          <SubscriptionSection
            billing={billing}
            usageCount={usage?.requestCount || 0}
            onSubscribe={handleSubscribe}
            onCancel={handleCancel}
            loading={loading}
          />
        </div>
      </div>
    </div>
  );
}
