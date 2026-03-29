import { execSync } from "child_process";

function ffmpegPath(): string {
  try {
    return execSync("which ffmpeg", { encoding: "utf8" }).trim();
  } catch {
    return "ffmpeg";
  }
}

export const config = {
  port: parseInt(process.env.UPLOAD_PORT ?? process.env.PORT ?? "8082"),
  host: "0.0.0.0",

  mongoUri: process.env.MONGODB_URI ?? "",
  mongoDb: process.env.MONGO_DB ?? "blh",

  jwtSecret: process.env.JWT_SECRET ?? "blh-dev-secret",

  videoCdnUrl: process.env.VIDEO_CDN_URL ?? "",
  thumbnailCdnUrl: process.env.THUMBNAIL_CDN_URL ?? "",

  tmpDir: process.env.TMP_DIR ?? "/tmp/blh-uploads",
  hlsOutputDir: process.env.HLS_OUTPUT_DIR ?? "/tmp/blh-hls",

  ffmpegBin: process.env.FFMPEG_BIN ?? ffmpegPath(),
  ffprobeBin: process.env.FFPROBE_BIN ?? (process.env.FFMPEG_BIN ?? ffmpegPath()).replace("ffmpeg", "ffprobe"),

  maxFileSizeBytes: parseInt(process.env.MAX_FILE_SIZE ?? String(4 * 1024 * 1024 * 1024)),
  shortDurationThresholdSecs: 120,

  allowedFormats: ["video/mp4", "video/quicktime", "video/x-msvideo", "video/webm"],

  hlsResolutions: [
    { width: 640, height: 360, bitrate: "800k", name: "360p" },
    { width: 1280, height: 720, bitrate: "2500k", name: "720p" },
    { width: 1920, height: 1080, bitrate: "5000k", name: "1080p" },
  ],

  workerConcurrency: parseInt(process.env.WORKER_CONCURRENCY ?? "2"),
};
