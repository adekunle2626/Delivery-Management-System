import mongoose from "mongoose";
import { env } from "./env";

export const connectDb = async (uri = env.mongoURI) => {
  try {
    // anything test related should use the test db
    if (process.env.NODE_ENV === "test" && uri !== env.mongoTestURI) {
      throw new Error("Tests must use the test database");
    }
    await mongoose.connect(uri);
    console.log("Connected to MongoDb successfully");
  } catch (error) {
    console.error("MongoDb connection failed:", error);
    process.exit(1);
  }
};
