import mongoose from "mongoose";
import { config } from "../config";

export async function connectMongo(): Promise<void> {
  try {
    await mongoose.connect(config.mongoUri);
    console.log("[mongo] connected");
  } catch (err: any) {
    console.error("[mongo] connection error:", err.message);
    throw err;
  }
}

mongoose.connection.on("error", (err) => {
  console.error("[mongo] error:", err.message);
});
