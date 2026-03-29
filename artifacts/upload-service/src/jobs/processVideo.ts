import { jobQueue, type Job } from "../queue/JobQueue.js";
import { processVideo, type ProcessVideoPayload } from "../processors/VideoProcessor.js";
import pino from "pino";

const logger = pino({ name: "process-video-job" });

const JOB_NAME = "process-video";

export function registerVideoProcessingJob(): void {
  jobQueue.registerHandler<ProcessVideoPayload>(JOB_NAME, async (job: Job<ProcessVideoPayload>) => {
    logger.info({ jobId: job.data.jobId }, "Starting video processing job");
    await processVideo(job.data);
  });

  jobQueue.on("completed", (job: Job) => {
    logger.info({ jobId: job.id }, "Job completed successfully");
  });

  jobQueue.on("failed", (job: Job, err: Error) => {
    logger.error({ jobId: job.id, err: err.message }, "Job failed permanently");
  });
}

export async function enqueueVideoJob(payload: ProcessVideoPayload): Promise<string> {
  logger.info({ jobId: payload.jobId }, "Enqueuing video processing job (async)");
  setImmediate(() => {
    jobQueue.add(JOB_NAME, payload, {
      jobId: payload.jobId,
      maxAttempts: 3,
    }).catch((err) => {
      logger.error({ jobId: payload.jobId, err }, "Failed to enqueue job");
    });
  });
  return payload.jobId;
}
