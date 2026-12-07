import mongoose from "mongoose";
import { env } from "./env";

export const connectDb = async () => {
  try {
    await mongoose.connect(env.mongoURI);
    console.log("Connected to MongoDb successfully");
  } catch (error) {
    console.error("MongoDb connection failed:", error);
    process.exit(1);
  }
};
