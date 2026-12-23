import IORedis from "ioredis";
import { env } from "./env";

// establish connection to the redis server
const redis =
  process.env.NODE_ENV === "production"
    ? new IORedis(env.redisUrl, {
        maxRetriesPerRequest: null,
      })
    : new IORedis({
        host: "localhost",
        port: 6379,
        maxRetriesPerRequest: null,
      });

export default redis;
