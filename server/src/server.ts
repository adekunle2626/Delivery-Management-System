import app from "./app";
import mongoose from "mongoose";
import { Server, createServer } from "http";
import { env } from "./config/env";
import { connectDb } from "./config/database";
import assignmentWorker from "./worker/assignmentWorker";
import pendingDeliveryWorker from "./worker/pendingDeliveryWorker";
import pendingDeliveryQueue from "./queue/pendingDeliveryQueue";
import { initializeSocket } from "./config/socket";

let server: Server;

const PORT = env.port;

const startServer = async () => {
  await connectDb();

  server = createServer(app);

  initializeSocket(server)

  server.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
  });
};

const shutdown = async () => {
  console.log("Shutting down server...");

  if (!server) {
    await mongoose.connection.close();
    process.exit(0);
  }

  server.close(async (error) => {
    if (error) {
      console.error("Error closing HTTP server:", error);
      process.exit(1);
    }

    console.log("HTTP server closed");

    try {
      // waits for active jobs to finish
      await assignmentWorker.close();
      await pendingDeliveryWorker.close();
      await pendingDeliveryQueue.close();

      await mongoose.connection.close();
      console.log("MongoDB connection closed");
      process.exit(0);
    } catch (error) {
      console.error("Error closing MongoDB connection:", error);
      process.exit(1);
    }
  });
};

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

startServer();
