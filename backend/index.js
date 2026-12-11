import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { connectMasterDb } from "./config/masterDb.js";
import { getTenantModel } from "./models/Tenant.js";
import { tenantResolver } from "./middleware/tenantResolver.js";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", service: "TenantOS Backend" });
});

app.post("/api/tenants", async (req, res) => {
  try {
    const { name, subdomain, dbUri, branding } = req.body;
    const masterConn = await connectMasterDb();
    const Tenant = getTenantModel(masterConn);
    const tenant = await Tenant.create({ name, subdomain, dbUri, branding });
    res.status(201).json(tenant);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.get("/api/tenant/config", tenantResolver, (req, res) => {
  const { name, subdomain, branding, plan } = req.tenant;
  res.json({ name, subdomain, branding, plan });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`TenantOS backend running on port ${PORT}`);
});
