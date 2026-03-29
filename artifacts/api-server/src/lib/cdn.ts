const VIDEO_CDN_URL = process.env.VIDEO_CDN_URL ?? "";
const THUMBNAIL_CDN_URL = process.env.THUMBNAIL_CDN_URL ?? "";

export function buildPlaylistUrl(videoPath: string): string {
  if (videoPath.startsWith("http")) return videoPath;
  return `${VIDEO_CDN_URL}/${videoPath}`;
}

export function buildThumbnailUrl(thumbnailPath: string): string {
  if (thumbnailPath.startsWith("http")) return thumbnailPath;
  return `${THUMBNAIL_CDN_URL}/${thumbnailPath}`;
}

export function getCdnUrls() {
  return { VIDEO_CDN_URL, THUMBNAIL_CDN_URL };
}
