import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import { Server } from "http";
import { env } from "./config/env";
import { connectDb } from "./config/database";
import swaggerUi from "swagger-ui-express";
import authRoutes from "./routes/authRoutes";
import errorHandler from "./middleware/errorHandler";
import driverRoutes from "./routes/driverRoutes";
import deliveryRoutes from "./routes/deliveryRoutes";
import assignmentRoutes from "./routes/assignmentRoutes";

import assignmentWorker from "./worker/assignmentWorker";
import "./worker/pendingDeliveryWorker";
import "./queue/pendingDeliveryQueue";

const swaggerFile = require("./config/swagger-output.json");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (_req, res) => {
  res.status(200).json({ message: "Delivery management system is running" });
});

app.use("/api", authRoutes);
app.use("/api", driverRoutes);
app.use("/api", deliveryRoutes);
app.use("/api", assignmentRoutes);

app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerFile));

app.use(errorHandler);

let server: Server;

const PORT = env.port;

const startServer = async () => {
  await connectDb();

  server = app.listen(PORT, () => {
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
      await assignmentWorker.close(); // waits for active jobs to finish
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
