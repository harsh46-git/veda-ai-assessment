import IORedis from "ioredis";
import { config } from "../config";

// BullMQ requires maxRetriesPerRequest=null
export const redisConnection = new IORedis(config.redisUrl, {
  maxRetriesPerRequest: null,
});

// Separate connection for pub/sub (subscriber connections must be dedicated)
export const redisSubscriber = new IORedis(config.redisUrl, {
  maxRetriesPerRequest: null,
});

// Separate connection for general cache/publish
export const redisPublisher = new IORedis(config.redisUrl, {
  maxRetriesPerRequest: null,
});

export const CHANNELS = {
  PROGRESS: "vedaai:progress",
  COMPLETE: "vedaai:complete",
  ERROR: "vedaai:error",
};

export const CACHE_KEYS = {
  assignment: (id: string) => `vedaai:assignment:${id}`,
};

redisConnection.on("error", (err) => {
  console.error("[redis] connection error:", err.message);
});

redisConnection.on("connect", () => {
  console.log("[redis] connected");
});
