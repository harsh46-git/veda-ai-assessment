import { Queue } from "bullmq";
import { redisConnection } from "./redis";
import type { GenerationJobData } from "../types";

export const GENERATION_QUEUE = "vedaai-generation";

export const generationQueue = new Queue<GenerationJobData>(GENERATION_QUEUE, {
  connection: redisConnection,
  defaultJobOptions: {
    attempts: 2,
    backoff: { type: "exponential", delay: 2000 },
    removeOnComplete: { age: 3600, count: 100 },
    removeOnFail: { age: 24 * 3600 },
  },
});

export async function enqueueGeneration(data: GenerationJobData) {
  return generationQueue.add("generate", data, {
    jobId: data.assignmentId,
  });
}
