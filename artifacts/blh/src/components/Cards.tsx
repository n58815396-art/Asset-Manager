import { Link } from "wouter";
import { type Video, type Short } from "@workspace/api-client-react";
import { Play } from "lucide-react";
import { formatViews, formatDuration, formatTimeAgo, getImgUrl, cn } from "@/lib/utils";

export function VideoCard({ video, className }: { video: Video; className?: string }) {
  const thumbUrl = getImgUrl(video.thumbnailUrl, "1536440136628-849c177e76a1");

  return (
    <Link href={`/video/${video.id}`} className={cn("group flex flex-col w-full", className)}>
      <div className="relative w-full aspect-video overflow-hidden rounded-xl bg-card">
        <img
          src={thumbUrl}
          alt={video.title}
          className="w-full h-full object-cover transition-transform duration-400 group-hover:scale-103"
        />
        <div className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded-md bg-black/85 text-[11px] font-semibold text-white">
          {formatDuration(video.duration)}
        </div>
      </div>

      <div className="flex gap-2.5 items-start pt-2.5 px-1">
        <div className="w-8 h-8 rounded-full bg-card overflow-hidden shrink-0 border border-white/8 mt-0.5">
          {video.channel?.avatarUrl ? (
            <img src={video.channel.avatarUrl} alt={video.channel.displayName} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-gray-700 to-gray-900" />
          )}
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="text-[13px] font-semibold text-white line-clamp-2 leading-snug">
            {video.title}
          </h3>
          <p className="text-[12px] text-gray-500 mt-1">
            {video.channel?.displayName || "Unknown"}
          </p>
          <p className="text-[11px] text-gray-600 mt-0.5">
            {formatViews(video.viewCount)} views · {formatTimeAgo(video.createdAt)}
          </p>
        </div>
      </div>
    </Link>
  );
}

export function ShortCard({ short, className }: { short: Short; className?: string }) {
  const thumbUrl = getImgUrl(short.thumbnailUrl, "1518173946091-aae33c4ba524");

  return (
    <Link href={`/scrolls?id=${short.id}`} className={cn("group block relative w-full aspect-[9/16] rounded-xl overflow-hidden bg-card", className)}>
      <img
        src={thumbUrl}
        alt={short.title}
        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
      <div className="absolute bottom-0 left-0 right-0 p-2.5">
        <h3 className="text-white font-medium text-xs line-clamp-2 text-shadow leading-snug">
          {short.title}
        </h3>
        <p className="text-[10px] text-gray-300 mt-1 font-medium">
          {formatViews(short.viewCount)}
        </p>
      </div>
      <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200">
        <div className="w-10 h-10 rounded-full bg-black/50 backdrop-blur-sm flex items-center justify-center border border-white/30">
          <Play fill="currentColor" className="w-4 h-4 text-white ml-0.5" />
        </div>
      </div>
    </Link>
  );
}

export function VideoSkeleton() {
  return (
    <div className="flex flex-col gap-2.5 w-full animate-pulse">
      <div className="w-full aspect-video rounded-xl bg-white/6" />
      <div className="flex gap-2.5 px-1">
        <div className="w-8 h-8 rounded-full bg-white/6 shrink-0" />
        <div className="flex-1 space-y-1.5 py-0.5">
          <div className="h-3.5 bg-white/6 rounded w-full" />
          <div className="h-3.5 bg-white/6 rounded w-4/5" />
          <div className="h-3 bg-white/6 rounded w-2/5 mt-1" />
        </div>
      </div>
    </div>
  );
}

export function ShortSkeleton() {
  return (
    <div className="w-full aspect-[9/16] rounded-xl bg-white/6 animate-pulse" />
  );
}
