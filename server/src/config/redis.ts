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

console.log("NODE_ENV:", process.env.NODE_ENV);
console.log("REDIS_URL configured:", Boolean(env.redisUrl));
console.log("Redis target:", new URL(env.redisUrl).hostname);

redis.on("ready", () => console.log("Redis READY"));
redis.on("close", () => console.log("Redis connection closed"));
redis.on("reconnecting", () => console.log("Redis reconnecting"));

export default redis;
