import mongoose from "mongoose";

let masterConnection = null;

export const connectMasterDb = async () => {
  if (masterConnection) return masterConnection;

  const uri = process.env.MASTER_MONGO_URI;
  if (!uri) {
    throw new Error("MASTER_MONGO_URI is missing in .env");
  }

  masterConnection = await mongoose.createConnection(uri).asPromise();
  console.log("Connected to TenantOS Master DB");
  return masterConnection;
};
