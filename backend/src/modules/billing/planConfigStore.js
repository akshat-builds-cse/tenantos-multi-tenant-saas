import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import mongoose from "mongoose";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const STORE_FILE = path.join(__dirname, "plans.config.json");
const PLANS_COLLECTION = "plan_configs";
const AUDIT_COLLECTION = "plan_config_audit";
const CATALOG_ID = "active_catalog";
const MAX_LOGS = 25;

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

function readLocalFile() {
  try {
    if (fs.existsSync(STORE_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(STORE_FILE, "utf8"));
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // Fallback to defaults if local file is missing or unreadable
  }
  return cloneDefaults();
}

function writeLocalFile(plans) {
  try {
    fs.writeFileSync(STORE_FILE, JSON.stringify(plans, null, 2), "utf8");
  } catch {
    // Non-fatal on read-only/ephemeral filesystems
  }
}

function getDb() {
  if (mongoose.connection && mongoose.connection.readyState === 1 && mongoose.connection.db) {
    return mongoose.connection.db;
  }
  return null;
}

let cachedPlans = readLocalFile();
let cachedChangeLog = [];
let hydratedFromAtlas = false;
let hydratePromise = null;

export async function ensurePlansHydrated() {
  if (hydratedFromAtlas) return { storage: getDb() ? "atlas" : "memory", plans: cachedPlans };
  if (hydratePromise) return hydratePromise;

  const db = getDb();
  if (!db) return { storage: "local_fallback", plans: cachedPlans };

  hydratePromise = (async () => {
    try {
      const plansCol = db.collection(PLANS_COLLECTION);
      const auditCol = db.collection(AUDIT_COLLECTION);

      const doc = await plansCol.findOne({ _id: CATALOG_ID });
      if (doc && Array.isArray(doc.plans) && doc.plans.length > 0) {
        cachedPlans = doc.plans;
        writeLocalFile(cachedPlans);
      } else {
        await plansCol.updateOne(
          { _id: CATALOG_ID },
          { $set: { plans: cachedPlans, updatedAt: new Date().toISOString() } },
          { upsert: true }
        );
      }

      const logs = await auditCol
        .find({}, { projection: { _id: 0 } })
        .sort({ at: -1 })
        .limit(MAX_LOGS)
        .toArray();
      if (Array.isArray(logs)) cachedChangeLog = logs;

      hydratedFromAtlas = true;
      return { storage: "atlas", plans: cachedPlans };
    } catch {
      return { storage: "local_fallback", plans: cachedPlans };
    } finally {
      hydratePromise = null;
    }
  })();

  return hydratePromise;
}

if (mongoose.connection) {
  mongoose.connection.on("connected", () => {
    hydratedFromAtlas = false;
    void ensurePlansHydrated();
  });
  if (mongoose.connection.readyState === 1) {
    void ensurePlansHydrated();
  }
}

async function persistPlansToAtlas(plans) {
  const db = getDb();
  if (!db) return false;
  try {
    await db.collection(PLANS_COLLECTION).updateOne(
      { _id: CATALOG_ID },
      { $set: { plans, updatedAt: new Date().toISOString() } },
      { upsert: true }
    );
    return true;
  } catch {
    return false;
  }
}

export async function recordPlanAuditChange(devName, action, planId, detail) {
  const entry = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    at: new Date().toISOString(),
    devName,
    action,
    planId,
    detail,
  };
  cachedChangeLog.unshift(entry);
  if (cachedChangeLog.length > MAX_LOGS) cachedChangeLog.length = MAX_LOGS;

  const db = getDb();
  if (db) {
    try {
      await db.collection(AUDIT_COLLECTION).insertOne({ ...entry });
    } catch {
      // Keep in-memory log even if Atlas insert briefly fails
    }
  }
  return entry;
}

export function getPlanChangeLog() {
  return cachedChangeLog;
}

export function getPlanStorageMode() {
  return hydratedFromAtlas && getDb() ? "mongodb_atlas" : "local_fallback";
}

function readPlans() {
  if (getDb() && !hydratedFromAtlas) {
    void ensurePlansHydrated();
  }
  return cachedPlans;
}

function writePlans(plans) {
  cachedPlans = plans;
  writeLocalFile(plans);
  void persistPlansToAtlas(plans);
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
  const plans = [...readPlans()];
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
  const plans = [...readPlans()];
  const idx = plans.findIndex((p) => p.id === id || p.key === id);
  if (idx === -1) throw new Error(`Plan "${id}" not found`);
  const updated = sanitizePlan(payload, plans[idx]);
  if (updated.popular) plans.forEach((p, i) => { if (i !== idx) p.popular = false; });
  plans[idx] = updated;
  writePlans(plans);
  return updated;
}

export function deleteConfiguredPlan(id) {
  const plans = [...readPlans()];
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
