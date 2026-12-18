import mongoose from "mongoose";

let masterConnection = null;

export const connectMasterDb = async () => {
  if (masterConnection && masterConnection.readyState === 1) {
    return masterConnection;
  }

  const uri = process.env.MASTER_MONGO_URI;
  if (!uri) {
    throw new Error("MASTER_MONGO_URI is missing in .env");
  }

  if (masterConnection) {
    try {
      await masterConnection.close();
    } catch {
      // ignore stale socket close error
    }
    masterConnection = null;
  }

  masterConnection = await mongoose
    .createConnection(uri, {
      serverSelectionTimeoutMS: 10000,
      socketTimeoutMS: 45000,
      maxPoolSize: 10,
    })
    .asPromise();

  masterConnection.on("disconnected", () => {
    console.warn("TenantOS Master DB disconnected — will reconnect on next request");
  });

  console.log("Connected to TenantOS Master DB");
  return masterConnection;
};
