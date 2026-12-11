import { Worker } from "bullmq";
import redis from "../config/redis";
import { Assignment } from "../models/Assignment";
import DriverProfile from "../models/Driver";
import { Delivery } from "../models/Delivery";
import { assignDriver } from "../services/assignDriver";

// the worker that actually does the job
const assignmentWorker = new Worker(
  "assignment-expiration",
  async (job) => {
    // console.log("Worker received job:", job.data);
    const assignmentId = job.data.assignmentId;

    const assignment = await Assignment.findOneAndUpdate(
      { _id: assignmentId, status: "awaiting_response" },
      { status: "expired" },
      { returnDocument: "after" },
    );

    if (!assignment) {
      return;
    }

    if (assignment.status !== "awaiting_response") {
      return;
    }

    await DriverProfile.findByIdAndUpdate(
      assignment.driver,
      { isAvailable: true },
      { returnDocument: "after" },
    );

    await Delivery.findByIdAndUpdate(
      assignment.delivery,
      { status: "pending" },
      { returnDocument: "after" },
    );

    await assignDriver(String(assignment.delivery));
  },
  { connection: redis },
);
// next, to connect it to ur app... import it in server.ts(just import it and ur good)

export default assignmentWorker;
