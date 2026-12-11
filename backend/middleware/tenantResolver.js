import { connectMasterDb } from "../config/masterDb.js";
import { getTenantModel } from "../models/Tenant.js";

export const tenantResolver = async (req, res, next) => {
  try {
    const host = (req.headers.host || "").split(":")[0].toLowerCase();
    const parts = host.split(".");

    let subdomain = req.headers["x-tenant-subdomain"]?.toString().toLowerCase();

    if (!subdomain && parts.length >= 2 && parts[0] !== "localhost" && parts[0] !== "www") {
      subdomain = parts[0];
    }

    if (!subdomain) {
      return res.status(400).json({ error: "Tenant subdomain not provided" });
    }

    const masterConn = await connectMasterDb();
    const Tenant = getTenantModel(masterConn);
    const tenant = await Tenant.findOne({ subdomain, isActive: true }).lean();

    if (!tenant) {
      return res.status(404).json({ error: `Tenant '${subdomain}' not found or inactive` });
    }

    req.tenant = tenant;
    next();
  } catch (err) {
    next(err);
  }
};
