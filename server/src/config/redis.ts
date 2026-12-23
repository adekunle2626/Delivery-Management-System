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

redis.on("ready", () => console.log("Redis is ready"));

redis.on("error", (err) => console.error("Redis error:", err));

redis.on("connect", () => console.log("Redis connected"));

export default redis;
