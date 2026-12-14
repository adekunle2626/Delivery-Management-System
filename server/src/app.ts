import express from "express";
import cors from "cors";
import authRoutes from "./routes/authRoutes";
import errorHandler from "./middleware/errorHandler";
import driverRoutes from "./routes/driverRoutes";
import deliveryRoutes from "./routes/deliveryRoutes";
import assignmentRoutes from "./routes/assignmentRoutes";
import swaggerUi from "swagger-ui-express";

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

export default app;
