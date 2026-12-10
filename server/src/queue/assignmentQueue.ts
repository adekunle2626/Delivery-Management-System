import { Queue } from "bullmq";
import redis from "../config/redis";

// create the assignment queue instance incharge of managing the assignment expiration
const assignmentQueue = new Queue("assignment-expiration", {
  connection: redis,
});

export default assignmentQueue;
