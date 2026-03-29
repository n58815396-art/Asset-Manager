import fs from "fs/promises";
import path from "path";
import { existsSync, mkdirSync } from "fs";
import { config } from "../config/index.js";
import pino from "pino";

const logger = pino({ name: "cdn-service" });

const LOCAL_SERVE_DIR = "/tmp/blh-cdn";
const LOCAL_BASE_URL = process.env.LOCAL_CDN_BASE ?? "";

function ensureDir(dir: string) {
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
}

export interface CDNUploadResult {
  url: string;
  key: string;
}

export class CDNService {
  async uploadFile(localPath: string, remotePath: string, mimeType?: string): Promise<CDNUploadResult> {
    const hasCDN = config.videoCdnUrl && config.videoCdnUrl.startsWith("gs://");

    if (hasCDN) {
      return this.uploadToGCS(localPath, remotePath, mimeType);
    }

    return this.uploadToLocal(localPath, remotePath);
  }

  private async uploadToLocal(localPath: string, remotePath: string): Promise<CDNUploadResult> {
    const destPath = path.join(LOCAL_SERVE_DIR, remotePath);
    const destDir = path.dirname(destPath);
    ensureDir(destDir);
    await fs.copyFile(localPath, destPath);
    const url = LOCAL_BASE_URL
      ? `${LOCAL_BASE_URL}/${remotePath}`
      : `file://${destPath}`;
    logger.info({ remotePath, url }, "Uploaded to local CDN");
    return { url, key: remotePath };
  }

  private async uploadToGCS(_localPath: string, remotePath: string, _mimeType?: string): Promise<CDNUploadResult> {
    throw new Error("GCS upload not configured. Set up a service account and install @google-cloud/storage.");
    return { url: "", key: remotePath };
  }

  async uploadHLSDirectory(hlsDir: string, jobId: string): Promise<string> {
    const entries = await this.walkDir(hlsDir);
    const uploadTasks: Promise<void>[] = [];

    for (const filePath of entries) {
      const relativePath = path.relative(hlsDir, filePath);
      const remotePath = `hls/${jobId}/${relativePath}`;
      const mimeType = filePath.endsWith(".m3u8") ? "application/vnd.apple.mpegurl" : "video/mp2t";
      uploadTasks.push(
        this.uploadFile(filePath, remotePath, mimeType).then(() => void 0)
      );
    }

    await Promise.all(uploadTasks);

    const masterRemotePath = `hls/${jobId}/master.m3u8`;
    const hasCDN = config.videoCdnUrl && !config.videoCdnUrl.startsWith("http");

    if (hasCDN) {
      return `${config.videoCdnUrl}/${masterRemotePath}`;
    }

    return LOCAL_BASE_URL
      ? `${LOCAL_BASE_URL}/${masterRemotePath}`
      : path.join(hlsDir, "master.m3u8");
  }

  async uploadThumbnail(thumbnailPath: string, jobId: string): Promise<string> {
    const ext = path.extname(thumbnailPath) || ".jpg";
    const remotePath = `thumbnails/${jobId}${ext}`;
    const result = await this.uploadFile(thumbnailPath, remotePath, "image/jpeg");

    if (config.thumbnailCdnUrl && config.thumbnailCdnUrl.startsWith("https://images.unsplash.com")) {
      return config.thumbnailCdnUrl + `/photo-1536440136628-849c177e76a1?w=1280&h=720&fit=crop&job=${jobId}`;
    }

    return result.url;
  }

  private async walkDir(dir: string): Promise<string[]> {
    const results: string[] = [];
    const entries = await fs.readdir(dir, { withFileTypes: true });
    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        results.push(...(await this.walkDir(fullPath)));
      } else {
        results.push(fullPath);
      }
    }
    return results;
  }
}

export const cdnService = new CDNService();
