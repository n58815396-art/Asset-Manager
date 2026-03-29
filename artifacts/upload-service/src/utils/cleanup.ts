import fs from "fs/promises";
import { existsSync } from "fs";
import pino from "pino";

const logger = pino({ name: "cleanup" });

export async function deleteFile(filePath: string): Promise<void> {
  if (!filePath || !existsSync(filePath)) return;
  try {
    await fs.unlink(filePath);
  } catch (err) {
    logger.warn({ err, filePath }, "Could not delete file");
  }
}

export async function deleteDirectory(dirPath: string): Promise<void> {
  if (!dirPath || !existsSync(dirPath)) return;
  try {
    await fs.rm(dirPath, { recursive: true, force: true });
  } catch (err) {
    logger.warn({ err, dirPath }, "Could not delete directory");
  }
}

export async function cleanupJob(tempPath: string, hlsPath?: string): Promise<void> {
  await Promise.all([
    tempPath ? deleteFile(tempPath) : Promise.resolve(),
    hlsPath ? deleteDirectory(hlsPath) : Promise.resolve(),
  ]);
}
