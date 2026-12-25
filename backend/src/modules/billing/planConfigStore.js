import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const STORE_FILE = path.join(__dirname, "plans.config.json");

const DEFAULT_PLANS = [
  {
    id: "free",
    key: "free",
    name: "Starter Free",
    tagline: "Evaluation & small sandboxes",
    monthlyPriceUsd: 0,
    annualDiscountPct: 20,
    apiCallLimit: 1000,
    maxProjects: 5,
    maxMembers: 3,
    overagePer1kUsd: 0,
    active: true,
    popular: false,
    isDefault: true,
    features: ["Up to 3 members", "Isolated tenant DB", "Kanban workspace"],
  },
  {
    id: "pro",
    key: "pro",
    name: "Pro Growth",
    tagline: "For scaling SaaS teams",
    monthlyPriceUsd: 29,
    annualDiscountPct: 20,
    apiCallLimit: 50000,
    maxProjects: 50,
    maxMembers: 25,
    overagePer1kUsd: 2,
    active: true,
    popular: true,
    isDefault: false,
    features: ["Up to 25 RBAC members", "Tenant API Keys & Audit", "$2/1k overage + CSV Export"],
  },
  {
    id: "enterprise",
    key: "enterprise",
    name: "Enterprise Scale",
    tagline: "High-throughput & compliance",
    monthlyPriceUsd: 99,
    annualDiscountPct: 20,
    apiCallLimit: 500000,
    maxProjects: 500,
    maxMembers: 500,
    overagePer1kUsd: 1,
    active: true,
    popular: false,
    isDefault: false,
    features: ["500+ members & SLA", "Full Webhook & Security Log", "$1/1k overage + Priority"],
  },
];

function cloneDefaults() {
  return DEFAULT_PLANS.map((p) => ({ ...p, features: [...p.features] }));
}

function readPlans() {
  try {
    if (fs.existsSync(STORE_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(STORE_FILE, "utf8"));
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // Fallback to defaults if config file is missing or unreadable
  }
  return cloneDefaults();
}

function writePlans(plans) {
  fs.writeFileSync(STORE_FILE, JSON.stringify(plans, null, 2), "utf8");
  return plans;
}

function sanitizePlan(input = {}, existing = null) {
  const id = String(existing?.id || input.id || input.key || input.name || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-|-$/g, "");
  if (!id) throw new Error("Plan id/name is required");

  const features = Array.isArray(input.features)
    ? input.features.map((f) => String(f).trim()).filter(Boolean)
    : existing?.features || [];

  const monthlyPriceUsd = Math.max(0, Number(input.monthlyPriceUsd ?? existing?.monthlyPriceUsd ?? 0));
  const annualDiscountPct = Math.min(80, Math.max(0, Number(input.annualDiscountPct ?? existing?.annualDiscountPct ?? 20)));
  const apiCallLimit = Math.max(100, Math.floor(Number(input.apiCallLimit ?? existing?.apiCallLimit ?? 1000)));
  const maxProjects = Math.max(1, Math.floor(Number(input.maxProjects ?? existing?.maxProjects ?? 5)));
  const maxMembers = Math.max(1, Math.floor(Number(input.maxMembers ?? existing?.maxMembers ?? 3)));
  const overagePer1kUsd = Math.max(0, Number(input.overagePer1kUsd ?? existing?.overagePer1kUsd ?? 0));

  return {
    id,
    key: id,
    name: String(input.name ?? existing?.name ?? id).trim(),
    tagline: String(input.tagline ?? existing?.tagline ?? "").trim(),
    monthlyPriceUsd,
    annualDiscountPct,
    apiCallLimit,
    maxProjects,
    maxMembers,
    overagePer1kUsd,
    active: input.active !== undefined ? Boolean(input.active) : existing?.active ?? true,
    popular: input.popular !== undefined ? Boolean(input.popular) : existing?.popular ?? false,
    isDefault: existing?.isDefault ?? false,
    features,
    updatedAt: new Date().toISOString(),
  };
}

export function listAllConfiguredPlans() {
  return readPlans();
}

export function listConfiguredActivePlans() {
  return readPlans().filter((p) => p.active !== false);
}

export function createConfiguredPlan(payload) {
  const plans = readPlans();
  const plan = sanitizePlan(payload);
  if (plans.some((p) => p.id === plan.id)) {
    throw new Error(`Plan "${plan.id}" already exists`);
  }
  if (plan.popular) plans.forEach((p) => { p.popular = false; });
  plans.push(plan);
  writePlans(plans);
  return plan;
}

export function updateConfiguredPlan(id, payload) {
  const plans = readPlans();
  const idx = plans.findIndex((p) => p.id === id || p.key === id);
  if (idx === -1) throw new Error(`Plan "${id}" not found`);
  const updated = sanitizePlan(payload, plans[idx]);
  if (updated.popular) plans.forEach((p, i) => { if (i !== idx) p.popular = false; });
  plans[idx] = updated;
  writePlans(plans);
  return updated;
}

export function deleteConfiguredPlan(id) {
  const plans = readPlans();
  const target = plans.find((p) => p.id === id || p.key === id);
  if (!target) throw new Error(`Plan "${id}" not found`);
  if (target.isDefault) throw new Error("Cannot delete the default Starter Free plan");
  const next = plans.filter((p) => p.id !== target.id);
  writePlans(next);
  return { deletedId: target.id };
}

export function resetConfiguredPlans() {
  return writePlans(cloneDefaults());
}
