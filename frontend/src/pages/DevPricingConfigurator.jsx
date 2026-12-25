import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  fetchDevPlans,
  createDevPlan,
  updateDevPlan,
  deleteDevPlan,
  resetDevPlans,
  verifyDevAccess,
  getStoredDevAuth,
  setStoredDevAuth,
  clearStoredDevAuth,
} from "../api/devPlans";

const USD_TO_INR = 84;

const EMPTY_PLAN = {
  id: "",
  name: "",
  tagline: "",
  monthlyPriceUsd: 49,
  annualDiscountPct: 20,
  apiCallLimit: 100000,
  maxProjects: 100,
  maxMembers: 50,
  overagePer1kUsd: 1.5,
  active: true,
  popular: false,
  featuresText: "Priority support\nAudit log export\nDedicated quota guards",
};

export default function DevPricingConfigurator() {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState("");
  const [currency, setCurrency] = useState("USD");
  const [cycle, setCycle] = useState("monthly");
  const [notice, setNotice] = useState(null);
  const [showNew, setShowNew] = useState(false);
  const [newPlan, setNewPlan] = useState(EMPTY_PLAN);
  const [showJson, setShowJson] = useState(false);
  const [changeLog, setChangeLog] = useState([]);
  const [auth, setAuth] = useState(() => getStoredDevAuth());
  const [devNameInput, setDevNameInput] = useState(() => getStoredDevAuth().devName || "");
  const [devKeyInput, setDevKeyInput] = useState("");
  const [authError, setAuthError] = useState("");
  const [unlocked, setUnlocked] = useState(Boolean(getStoredDevAuth().devKey));

  const flash = (type, text) => {
    setNotice({ type, text });
    setTimeout(() => setNotice(null), 3500);
  };

  const loadPlans = async () => {
    setLoading(true);
    try {
      const data = await fetchDevPlans();
      setPlans(data.plans || []);
      if (data.changeLog) setChangeLog(data.changeLog);
      setChangeLog(data.changeLog || []);
    } catch (err) {
      if (err.status === 401) { clearStoredDevAuth(); setUnlocked(false); setAuthError("Session expired or invalid key"); } else { flash("error", err.message || "Failed to load plans"); }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (unlocked) loadPlans();
  }, [unlocked]);

  const handleUnlock = async (e) => {
    e.preventDefault();
    setAuthError("");
    try {
      await verifyDevAccess(devKeyInput.trim(), devNameInput.trim() || "Developer");
      setStoredDevAuth(devKeyInput.trim(), devNameInput.trim() || "Developer");
      setAuth({ devKey: devKeyInput.trim(), devName: devNameInput.trim() || "Developer" });
      setUnlocked(true);
      setDevKeyInput("");
    } catch (err) {
      setAuthError(err.message || "Invalid Developer Key");
    }
  };

  const handleLock = () => {
    clearStoredDevAuth();
    setUnlocked(false);
    setPlans([]);
    setChangeLog([]);
  };

  const summary = useMemo(() => {
    const activePlans = plans.filter((p) => p.active !== false).length;
    const paid = plans.filter((p) => Number(p.monthlyPriceUsd) > 0);
    const avgUsd = paid.length
      ? paid.reduce((s, p) => s + Number(p.monthlyPriceUsd), 0) / paid.length
      : 0;
    const maxCalls = plans.reduce((m, p) => Math.max(m, Number(p.apiCallLimit || 0)), 0);
    return { activePlans, hiddenPlans: plans.length - activePlans, avgUsd, maxCalls };
  }, [plans]);

  const formatPrice = (plan) => {
    const base = Number(plan.monthlyPriceUsd || 0);
    const disc = Number(plan.annualDiscountPct || 0);
    const monthly = cycle === "annual" ? base * (1 - disc / 100) : base;
    if (currency === "INR") return `₹${Math.round(monthly * USD_TO_INR).toLocaleString("en-IN")}`;
    return `$${monthly.toFixed(monthly % 1 === 0 ? 0 : 2)}`;
  };

  const updateLocalField = (id, field, value) => {
    setPlans((prev) => prev.map((p) => (p.id === id ? { ...p, [field]: value } : p)));
  };

  const handleSave = async (plan) => {
    setSavingId(plan.id);
    try {
      const payload = {
        ...plan,
        monthlyPriceUsd: Number(plan.monthlyPriceUsd),
        annualDiscountPct: Number(plan.annualDiscountPct),
        apiCallLimit: Number(plan.apiCallLimit),
        maxProjects: Number(plan.maxProjects),
        maxMembers: Number(plan.maxMembers),
        overagePer1kUsd: Number(plan.overagePer1kUsd),
        features: Array.isArray(plan.features)
          ? plan.features
          : String(plan.features || "").split("\n").map((s) => s.trim()).filter(Boolean),
      };
      const data = await updateDevPlan(plan.id, payload);
      setPlans((prev) =>
        prev.map((p) => {
          if (p.id === data.plan.id) return data.plan;
          return data.plan.popular ? { ...p, popular: false } : p;
        })
      );
      if (data.changeLog) setChangeLog(data.changeLog);
      flash("ok", `Saved "${data.plan.name}" — /api/public/plans updated live`);
    } catch (err) {
      flash("error", err.message);
    } finally {
      setSavingId("");
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...newPlan,
        features: newPlan.featuresText.split("\n").map((s) => s.trim()).filter(Boolean),
      };
      await createDevPlan(payload);
      setNewPlan(EMPTY_PLAN);
      setShowNew(false);
      await loadPlans();
      flash("ok", "New plan created and published");
    } catch (err) {
      flash("error", err.message);
    }
  };

  const handleDelete = async (plan) => {
    if (!window.confirm(`Delete plan "${plan.name}"?`)) return;
    try {
      await deleteDevPlan(plan.id);
      await loadPlans();
      flash("ok", `Deleted "${plan.name}"`);
    } catch (err) {
      flash("error", err.message);
    }
  };

  const handleReset = async () => {
    if (!window.confirm("Reset all plans back to TenantOS defaults?")) return;
    try {
      const data = await resetDevPlans();
      setPlans(data.plans || []);
      flash("ok", "Reset to default Starter / Pro / Enterprise plans");
    } catch (err) {
      flash("error", err.message);
    }
  };

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(plans, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "tenantos-plans-config.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!unlocked) {
    return (
      <div className="min-h-screen bg-[#070918] text-slate-100 flex items-center justify-center p-6">
        <form onSubmit={handleUnlock} className="w-full max-w-md bg-[#10142c]/90 border border-violet-500/40 rounded-2xl p-7 space-y-4 shadow-2xl shadow-violet-950/40">
          <span className="inline-block text-xs font-semibold uppercase tracking-wider px-3 py-1 rounded-full bg-violet-500/20 text-violet-300 border border-violet-400/30">
            Restricted • Developer Console
          </span>
          <h1 className="text-2xl font-bold text-white">Plan & Pricing Control</h1>
          <p className="text-xs text-slate-400">Only authorized TenantOS developers can modify platform pricing, quotas, and live plans.</p>
          {authError && <div className="px-3 py-2 rounded-xl bg-rose-500/15 border border-rose-500/40 text-xs text-rose-200">{authError}</div>}
          <label className="block text-xs text-slate-300">Developer Name
            <input required value={devNameInput} onChange={(e) => setDevNameInput(e.target.value)} placeholder="e.g. Akshat, Aditya" className="mt-1 w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2.5 text-sm text-white" />
          </label>
          <label className="block text-xs text-slate-300">Developer Access Key
            <input required type="password" value={devKeyInput} onChange={(e) => setDevKeyInput(e.target.value)} placeholder="Enter DEV_ADMIN_KEY" className="mt-1 w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2.5 text-sm text-white" />
          </label>
          <button type="submit" className="w-full py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 font-semibold text-sm text-white">
            Unlock Console
          </button>
          <div className="text-center pt-1">
            <Link to="/projects" className="text-xs text-slate-400 hover:text-slate-200">← Back to Workspace</Link>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#070918] text-slate-100 p-5 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <header className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-[#10142c]/80 border border-violet-500/30 rounded-2xl p-5 backdrop-blur">
          <div>
            <span className="inline-block text-xs font-semibold tracking-wider uppercase px-3 py-1 rounded-full bg-violet-500/20 text-violet-300 border border-violet-400/30">
              Developer Console • Plan & Pricing Configurator
            </span>
            <h1 className="text-2xl md:text-3xl font-bold mt-2 text-white">
              Platform Plans & Pricing Control
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              Changes sync live with <code className="text-emerald-300">/api/public/plans</code> & billing quota guards.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Link to="/projects" className="px-3.5 py-2 text-sm rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700">
              ← Workspace
            </Link>
            <Link to="/subscription" className="px-3.5 py-2 text-sm rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700">
              View Public Plans
            </Link>
            <button onClick={handleExport} className="px-3.5 py-2 text-sm rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700">
              Export JSON
            </button>
            <button onClick={handleReset} className="px-3.5 py-2 text-sm rounded-xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/30">
              Reset Defaults
            </button>
            <button onClick={handleLock} className="px-3.5 py-2 text-sm rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/30">
              Lock ({auth.devName || "Dev"})
            </button>
            <button onClick={() => setShowNew((v) => !v)} className="px-4 py-2 text-sm font-semibold rounded-xl bg-violet-600 hover:bg-violet-500 text-white">
              {showNew ? "Close Form" : "+ New Plan"}
            </button>
          </div>
        </header>

        {notice && (
          <div className={`px-4 py-3 rounded-xl text-sm border ${notice.type === "error" ? "bg-rose-500/15 border-rose-500/40 text-rose-200" : "bg-emerald-500/15 border-emerald-500/40 text-emerald-200"}`}>
            {notice.text}
          </div>
        )}

        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-[#10142c]/80 border border-slate-800 rounded-2xl p-4">
            <p className="text-xs text-slate-400">Active Plans</p>
            <p className="text-3xl font-bold text-emerald-400 mt-1">{summary.activePlans}</p>
          </div>
          <div className="bg-[#10142c]/80 border border-slate-800 rounded-2xl p-4">
            <p className="text-xs text-slate-400">Hidden Plans</p>
            <p className="text-3xl font-bold text-slate-300 mt-1">{summary.hiddenPlans}</p>
          </div>
          <div className="bg-[#10142c]/80 border border-slate-800 rounded-2xl p-4">
            <p className="text-xs text-slate-400">Avg Paid Price (USD/mo)</p>
            <p className="text-3xl font-bold text-violet-300 mt-1">${summary.avgUsd.toFixed(0)}</p>
          </div>
          <div className="bg-[#10142c]/80 border border-slate-800 rounded-2xl p-4">
            <p className="text-xs text-slate-400">Highest API Quota</p>
            <p className="text-3xl font-bold text-sky-300 mt-1">{summary.maxCalls.toLocaleString()}</p>
          </div>
        </section>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-xl bg-slate-900 border border-slate-700 p-1">
              {["USD", "INR"].map((c) => (
                <button key={c} onClick={() => setCurrency(c)} className={`px-3 py-1 text-xs font-semibold rounded-lg ${currency === c ? "bg-violet-600 text-white" : "text-slate-400"}`}>
                  {c === "USD" ? "$ USD" : "₹ INR"}
                </button>
              ))}
            </div>
            <div className="inline-flex rounded-xl bg-slate-900 border border-slate-700 p-1">
              {["monthly", "annual"].map((b) => (
                <button key={b} onClick={() => setCycle(b)} className={`px-3 py-1 text-xs font-semibold rounded-lg capitalize ${cycle === b ? "bg-emerald-600 text-white" : "text-slate-400"}`}>
                  {b === "annual" ? "Annual Preview" : "Monthly"}
                </button>
              ))}
            </div>
          </div>
          <button onClick={() => setShowJson((v) => !v)} className="text-xs px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300">
            {showJson ? "Hide JSON Preview" : "Show Live JSON Preview"}
          </button>
        </div>

        {showNew && (
          <form onSubmit={handleCreate} className="bg-[#10142c] border border-violet-500/40 rounded-2xl p-5 grid grid-cols-1 md:grid-cols-4 gap-4">
            <h2 className="md:col-span-4 text-lg font-semibold text-white">Create New Platform Plan</h2>
            <input required placeholder="Slug ID (e.g. business)" value={newPlan.id} onChange={(e) => setNewPlan({ ...newPlan, id: e.target.value })} className="bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm" />
            <input required placeholder="Display Name" value={newPlan.name} onChange={(e) => setNewPlan({ ...newPlan, name: e.target.value })} className="bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm" />
            <input placeholder="Tagline" value={newPlan.tagline} onChange={(e) => setNewPlan({ ...newPlan, tagline: e.target.value })} className="md:col-span-2 bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm" />
            <label className="text-xs text-slate-400">Monthly USD
              <input type="number" min="0" step="0.01" value={newPlan.monthlyPriceUsd} onChange={(e) => setNewPlan({ ...newPlan, monthlyPriceUsd: e.target.value })} className="mt-1 w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white" />
            </label>
            <label className="text-xs text-slate-400">Annual Discount %
              <input type="number" min="0" max="80" value={newPlan.annualDiscountPct} onChange={(e) => setNewPlan({ ...newPlan, annualDiscountPct: e.target.value })} className="mt-1 w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white" />
            </label>
            <label className="text-xs text-slate-400">API Calls / mo
              <input type="number" min="100" value={newPlan.apiCallLimit} onChange={(e) => setNewPlan({ ...newPlan, apiCallLimit: e.target.value })} className="mt-1 w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white" />
            </label>
            <label className="text-xs text-slate-400">Max Projects
              <input type="number" min="1" value={newPlan.maxProjects} onChange={(e) => setNewPlan({ ...newPlan, maxProjects: e.target.value })} className="mt-1 w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white" />
            </label>
            <textarea rows={3} placeholder="Features (one per line)" value={newPlan.featuresText} onChange={(e) => setNewPlan({ ...newPlan, featuresText: e.target.value })} className="md:col-span-3 bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm" />
            <div className="flex flex-col justify-between gap-2">
              <label className="flex items-center gap-2 text-xs text-slate-300">
                <input type="checkbox" checked={newPlan.popular} onChange={(e) => setNewPlan({ ...newPlan, popular: e.target.checked })} />
                Mark as Popular
              </label>
              <button type="submit" className="w-full py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm">
                Create Plan
              </button>
            </div>
          </form>
        )}

        {loading ? (
          <div className="text-center py-12 text-slate-400">Loading platform plans...</div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {plans.map((plan) => (
              <div key={plan.id} className={`rounded-2xl p-5 border flex flex-col justify-between gap-4 bg-[#10142c]/85 ${plan.popular ? "border-violet-500/80 shadow-lg shadow-violet-900/20" : "border-slate-800"}`}>
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300">{plan.id}</span>
                    <div className="flex items-center gap-2">
                      <button onClick={() => updateLocalField(plan.id, "popular", !plan.popular)} className={`text-xs px-2.5 py-0.5 rounded-full border ${plan.popular ? "bg-violet-500/25 border-violet-400 text-violet-200" : "bg-slate-800 border-slate-700 text-slate-400"}`}>
                        {plan.popular ? "Popular ★" : "Set Popular"}
                      </button>
                      <button onClick={() => updateLocalField(plan.id, "active", !plan.active)} className={`text-xs px-2.5 py-0.5 rounded-full border ${plan.active !== false ? "bg-emerald-500/20 border-emerald-400 text-emerald-300" : "bg-rose-500/20 border-rose-400 text-rose-300"}`}>
                        {plan.active !== false ? "Active" : "Hidden"}
                      </button>
                    </div>
                  </div>

                  <div className="text-3xl font-bold text-white">
                    {formatPrice(plan)}
                    <span className="text-sm font-normal text-slate-400"> / mo</span>
                  </div>

                  <input value={plan.name || ""} onChange={(e) => updateLocalField(plan.id, "name", e.target.value)} placeholder="Plan Name" className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm font-semibold" />
                  <input value={plan.tagline || ""} onChange={(e) => updateLocalField(plan.id, "tagline", e.target.value)} placeholder="Tagline" className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-slate-300" />

                  <div className="grid grid-cols-2 gap-2 text-xs text-slate-400">
                    <label>Price (USD)
                      <input type="number" min="0" step="0.01" value={plan.monthlyPriceUsd} onChange={(e) => updateLocalField(plan.id, "monthlyPriceUsd", e.target.value)} className="mt-1 w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white" />
                    </label>
                    <label>Annual Disc %
                      <input type="number" min="0" max="80" value={plan.annualDiscountPct ?? 20} onChange={(e) => updateLocalField(plan.id, "annualDiscountPct", e.target.value)} className="mt-1 w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white" />
                    </label>
                    <label>API Calls/mo
                      <input type="number" min="100" value={plan.apiCallLimit} onChange={(e) => updateLocalField(plan.id, "apiCallLimit", e.target.value)} className="mt-1 w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white" />
                    </label>
                    <label>Max Projects
                      <input type="number" min="1" value={plan.maxProjects} onChange={(e) => updateLocalField(plan.id, "maxProjects", e.target.value)} className="mt-1 w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white" />
                    </label>
                    <label>Max Members
                      <input type="number" min="1" value={plan.maxMembers ?? 3} onChange={(e) => updateLocalField(plan.id, "maxMembers", e.target.value)} className="mt-1 w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white" />
                    </label>
                    <label>Overage $/1k
                      <input type="number" min="0" step="0.1" value={plan.overagePer1kUsd ?? 0} onChange={(e) => updateLocalField(plan.id, "overagePer1kUsd", e.target.value)} className="mt-1 w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white" />
                    </label>
                  </div>

                  <label className="block text-xs text-slate-400">Features (one per line)
                    <textarea
                      rows={3}
                      value={Array.isArray(plan.features) ? plan.features.join("\n") : plan.features || ""}
                      onChange={(e) => updateLocalField(plan.id, "features", e.target.value)}
                      className="mt-1 w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-200"
                    />
                  </label>
                </div>

                <div className="flex items-center gap-2 pt-2 border-t border-slate-800">
                  <button
                    onClick={() => handleSave(plan)}
                    disabled={savingId === plan.id}
                    className="flex-1 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white font-semibold text-sm"
                  >
                    {savingId === plan.id ? "Saving..." : "Save Changes"}
                  </button>
                  {!plan.isDefault && (
                    <button onClick={() => handleDelete(plan)} className="px-3 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/30 text-sm">
                      Delete
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {changeLog.length > 0 && (
          <section className="bg-[#10142c]/80 border border-slate-800 rounded-2xl p-5 space-y-3">
            <h3 className="text-sm font-semibold text-white">Recent Pricing Changes (Audit Log)</h3>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {changeLog.map((entry) => (
                <div key={entry.id} className="flex flex-wrap items-center justify-between gap-2 text-xs bg-slate-900/70 border border-slate-800 rounded-xl px-3 py-2">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-violet-500/20 text-violet-300 font-semibold">{entry.action}</span>
                    <span className="font-mono text-emerald-300">{entry.planId}</span>
                    <span className="text-slate-300">{entry.detail}</span>
                  </div>
                  <span className="text-slate-400">{entry.devName} • {new Date(entry.at).toLocaleTimeString()}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        {showJson && (
          <pre className="bg-[#050712] border border-slate-800 rounded-2xl p-4 text-xs text-emerald-300 overflow-x-auto">
            {JSON.stringify(plans, null, 2)}
          </pre>
        )}
      </div>
    </div>
  );
}
