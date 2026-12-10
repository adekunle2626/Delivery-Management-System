import IORedis from "ioredis";

// establish connection to the redis server
const redis = new IORedis({
  host: "localhost",
  port: 6379,
  maxRetriesPerRequest: null,
});

export default redis;
