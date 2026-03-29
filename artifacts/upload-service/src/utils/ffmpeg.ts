import ffmpeg from "fluent-ffmpeg";
import { config } from "../config/index.js";
import path from "path";
import fs from "fs/promises";
import { existsSync, mkdirSync } from "fs";

ffmpeg.setFfmpegPath(config.ffmpegBin);
ffmpeg.setFfprobePath(config.ffprobeBin);

export interface VideoInfo {
  duration: number;
  width: number;
  height: number;
  codec: string;
  bitrate: number;
  fps: number;
}

export function probeVideo(filePath: string): Promise<VideoInfo> {
  return new Promise((resolve, reject) => {
    ffmpeg.ffprobe(filePath, (err, metadata) => {
      if (err) return reject(err);

      const videoStream = metadata.streams.find((s) => s.codec_type === "video");
      if (!videoStream) return reject(new Error("No video stream found"));

      const duration = metadata.format.duration ?? 0;
      resolve({
        duration: Math.round(duration),
        width: videoStream.width ?? 0,
        height: videoStream.height ?? 0,
        codec: videoStream.codec_name ?? "unknown",
        bitrate: Math.round((metadata.format.bit_rate ?? 0) / 1000),
        fps: eval(videoStream.r_frame_rate ?? "25/1") || 25,
      });
    });
  });
}

export function extractThumbnail(
  inputPath: string,
  outputDir: string,
  filename = "thumbnail.jpg",
  timestampPercent = 10
): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!existsSync(outputDir)) mkdirSync(outputDir, { recursive: true });

    const outputPath = path.join(outputDir, filename);

    ffmpeg(inputPath)
      .setFfmpegPath(config.ffmpegBin)
      .screenshots({
        timestamps: [`${timestampPercent}%`],
        filename,
        folder: outputDir,
        size: "1280x720",
      })
      .on("end", () => resolve(outputPath))
      .on("error", reject);
  });
}

export interface HLSResult {
  masterPlaylist: string;
  outputDir: string;
  streams: { name: string; playlist: string }[];
}

export function convertToHLS(
  inputPath: string,
  outputDir: string,
  onProgress?: (percent: number) => void
): Promise<HLSResult> {
  return new Promise(async (resolve, reject) => {
    if (!existsSync(outputDir)) mkdirSync(outputDir, { recursive: true });

    const info = await probeVideo(inputPath).catch(() => null);
    const maxHeight = info?.height ?? 1080;

    const resolutions = config.hlsResolutions.filter((r) => r.height <= maxHeight);
    if (resolutions.length === 0) resolutions.push(config.hlsResolutions[0]);

    const masterLines = ["#EXTM3U", "#EXT-X-VERSION:3", ""];
    const streams: { name: string; playlist: string }[] = [];

    for (const res of resolutions) {
      const resDir = path.join(outputDir, res.name);
      mkdirSync(resDir, { recursive: true });
      const playlistPath = path.join(resDir, "playlist.m3u8");
      const segmentPattern = path.join(resDir, "seg%03d.ts");

      await new Promise<void>((res_, rej_) => {
        ffmpeg(inputPath)
          .setFfmpegPath(config.ffmpegBin)
          .output(playlistPath)
          .videoCodec("libx264")
          .audioCodec("aac")
          .videoBitrate(res.bitrate)
          .size(`${res.width}x${res.height}`)
          .outputOptions([
            "-hls_time 6",
            "-hls_list_size 0",
            "-hls_segment_filename", segmentPattern,
            "-hls_flags delete_segments+append_list",
            "-preset fast",
            "-profile:v baseline",
            "-level 3.0",
            "-movflags +faststart",
            "-f hls",
          ])
          .on("progress", (p) => onProgress?.(p.percent ?? 0))
          .on("end", () => res_())
          .on("error", rej_)
          .run();
      });

      masterLines.push(`#EXT-X-STREAM-INF:BANDWIDTH=${parseInt(res.bitrate) * 1000},RESOLUTION=${res.width}x${res.height}`);
      masterLines.push(`${res.name}/playlist.m3u8`);
      masterLines.push("");
      streams.push({ name: res.name, playlist: playlistPath });
    }

    const masterPath = path.join(outputDir, "master.m3u8");
    await fs.writeFile(masterPath, masterLines.join("\n"), "utf8");
    resolve({ masterPlaylist: masterPath, outputDir, streams });
  });
}
