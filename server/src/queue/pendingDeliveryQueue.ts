import { Queue } from "bullmq";
import redis from "../config/redis";

const pendingDeliveryQueue = new Queue("reassign-delivery", {
  connection: redis,
});

pendingDeliveryQueue.upsertJobScheduler(
  "pending-delivery-check", //uniquely identifies the scheduler
  {
    every: 2 * 60 * 1000,
  },
  {
    name: "check-pending-deliveries", //identifies the type of job.
    data: {}, //info passed to the worker. {} because the Worker will fetch pending deliveries directly from MongoDB.
  },
);

// note:this is a queue that registers a job scheduler that generates a job every 2mins

export default pendingDeliveryQueue;
