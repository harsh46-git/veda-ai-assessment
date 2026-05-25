import { Worker, Job } from "bullmq";
import { redisConnection, redisPublisher, CHANNELS } from "../services/redis";
import { GENERATION_QUEUE } from "../services/queue";
import { connectMongo } from "../services/mongo";
import { Assignment } from "../models/Assignment";
import { generateQuestionPaper } from "../services/aiService";
import { invalidateAssignment } from "../services/cache";
import type { GenerationJobData } from "../types";

async function publishProgress(
  assignmentId: string,
  status: "pending" | "processing" | "completed" | "failed",
  progress: number,
  label: string
) {
  await redisPublisher.publish(
    CHANNELS.PROGRESS,
    JSON.stringify({ assignmentId, status, progress, label })
  );
}

async function publishComplete(assignmentId: string, paper: any) {
  await redisPublisher.publish(
    CHANNELS.COMPLETE,
    JSON.stringify({ assignmentId, paper })
  );
}

async function publishError(assignmentId: string, error: string) {
  await redisPublisher.publish(
    CHANNELS.ERROR,
    JSON.stringify({ assignmentId, error })
  );
}

async function processJob(job: Job<GenerationJobData>) {
  const { assignmentId, input } = job.data;
  console.log(`[worker] processing job for assignment ${assignmentId}`);

  // Mark as processing
  await Assignment.findByIdAndUpdate(assignmentId, {
    status: "processing",
    progress: 5,
    progressLabel: "Starting generation...",
  });
  await invalidateAssignment(assignmentId);
  await publishProgress(assignmentId, "processing", 5, "Starting generation...");

  try {
    const paper = await generateQuestionPaper(input, async (label, progress) => {
      await Assignment.findByIdAndUpdate(assignmentId, {
        progress,
        progressLabel: label,
      });
      await publishProgress(assignmentId, "processing", progress, label);
    });

    // Save final
    await Assignment.findByIdAndUpdate(assignmentId, {
      status: "completed",
      progress: 100,
      progressLabel: "Done",
      paper,
      error: undefined,
    });
    await invalidateAssignment(assignmentId);

    await publishProgress(assignmentId, "completed", 100, "Done");
    await publishComplete(assignmentId, paper);

    console.log(`[worker] completed assignment ${assignmentId}`);
    return { success: true };
  } catch (err: any) {
    console.error(`[worker] failed assignment ${assignmentId}:`, err.message);
    await Assignment.findByIdAndUpdate(assignmentId, {
      status: "failed",
      error: err.message || "Unknown error",
      progressLabel: "Failed",
    });
    await invalidateAssignment(assignmentId);
    await publishError(assignmentId, err.message || "Unknown error");
    throw err; // let BullMQ retry per attempts config
  }
}

export function startWorker() {
  const worker = new Worker<GenerationJobData>(GENERATION_QUEUE, processJob, {
    connection: redisConnection,
    concurrency: 2,
  });

  worker.on("completed", (job) => {
    console.log(`[worker] job ${job.id} completed`);
  });
  worker.on("failed", (job, err) => {
    console.error(`[worker] job ${job?.id} failed:`, err.message);
  });

  return worker;
}

// If this file is run directly (npm run dev:worker), bootstrap a standalone worker.
if (require.main === module) {
  (async () => {
    await connectMongo();
    const worker = startWorker();
    console.log("[worker] standalone worker started");

    const shutdown = async () => {
      console.log("[worker] shutting down...");
      await worker.close();
      process.exit(0);
    };
    process.on("SIGINT", shutdown);
    process.on("SIGTERM", shutdown);
  })().catch((err) => {
    console.error("[worker] fatal:", err);
    process.exit(1);
  });
}
