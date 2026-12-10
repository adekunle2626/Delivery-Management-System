import { Worker } from "bullmq";
import redis from "../config/redis";
import { Delivery } from "../models/Delivery";
import { assignDriver } from "../services/assignDriver";

const pendingDeliveryWorker = new Worker(
  "reassign-delivery",
  async () => {
    const deliveries = await Delivery.find({ status: "pending" });
    // run sequentially ie match for one pending delivery to one available driver
    for (const delivery of deliveries) {
      await assignDriver(String(delivery._id));
    }
  },
  { connection: redis },
);

export default pendingDeliveryWorker;
