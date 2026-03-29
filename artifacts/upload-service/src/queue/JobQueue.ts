import { EventEmitter } from "events";
import pino from "pino";

const logger = pino({ name: "job-queue" });

export interface Job<T = unknown> {
  id: string;
  name: string;
  data: T;
  attempts: number;
  maxAttempts: number;
  createdAt: Date;
}

export type JobHandler<T = unknown> = (job: Job<T>) => Promise<void>;

interface QueuedJob<T> extends Job<T> {
  resolve: () => void;
  reject: (err: Error) => void;
}

export class InMemoryQueue extends EventEmitter {
  private queue: QueuedJob<unknown>[] = [];
  private running = 0;
  private handlers: Map<string, JobHandler<unknown>> = new Map();
  private readonly concurrency: number;

  constructor(concurrency = 2) {
    super();
    this.concurrency = concurrency;
  }

  registerHandler<T>(name: string, handler: JobHandler<T>): void {
    this.handlers.set(name, handler as JobHandler<unknown>);
  }

  async add<T>(name: string, data: T, opts: { jobId?: string; maxAttempts?: number } = {}): Promise<string> {
    const id = opts.jobId ?? `${name}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    await new Promise<void>((resolve, reject) => {
      const job: QueuedJob<T> = {
        id,
        name,
        data,
        attempts: 0,
        maxAttempts: opts.maxAttempts ?? 3,
        createdAt: new Date(),
        resolve,
        reject,
      };
      this.queue.push(job as QueuedJob<unknown>);
      this.tick();
    });
    return id;
  }

  private tick(): void {
    while (this.running < this.concurrency && this.queue.length > 0) {
      const job = this.queue.shift()!;
      this.running++;
      this.processJob(job);
    }
  }

  private async processJob(job: QueuedJob<unknown>): Promise<void> {
    const handler = this.handlers.get(job.name);
    if (!handler) {
      logger.error({ jobId: job.id, name: job.name }, "No handler registered");
      job.reject(new Error(`No handler for job type: ${job.name}`));
      this.running--;
      this.tick();
      return;
    }

    job.attempts++;
    try {
      logger.info({ jobId: job.id, name: job.name, attempt: job.attempts }, "Processing job");
      await handler(job);
      logger.info({ jobId: job.id }, "Job completed");
      this.emit("completed", job);
      job.resolve();
    } catch (err) {
      logger.error({ jobId: job.id, err, attempt: job.attempts }, "Job failed");
      if (job.attempts < job.maxAttempts) {
        logger.info({ jobId: job.id }, `Retrying (attempt ${job.attempts + 1}/${job.maxAttempts})`);
        const delay = Math.pow(2, job.attempts) * 1000;
        setTimeout(() => {
          this.queue.unshift(job);
          this.tick();
        }, delay);
        this.running--;
        return;
      }
      this.emit("failed", job, err);
      job.reject(err instanceof Error ? err : new Error(String(err)));
    } finally {
      if (job.attempts >= job.maxAttempts) {
        this.running--;
        this.tick();
      }
    }
  }

  get size(): number {
    return this.queue.length;
  }

  get activeCount(): number {
    return this.running;
  }
}

export const jobQueue = new InMemoryQueue(
  parseInt(process.env.WORKER_CONCURRENCY ?? "2")
);
