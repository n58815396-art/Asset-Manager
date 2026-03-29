import { useGetTrending } from "@workspace/api-client-react";
import { Layout } from "@/components/Layout";
import { formatViews, getImgUrl } from "@/lib/utils";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { Link } from "wouter";
import { TrendingUp } from "lucide-react";

type FilterType = "scrolls" | "videos" | "series";

function RankBadge({ rank }: { rank: number }) {
  const color =
    rank === 1 ? "text-yellow-400" :
    rank === 2 ? "text-gray-300" :
    rank === 3 ? "text-orange-400" : "text-white/25";
  return (
    <span className={cn("font-display text-3xl md:text-4xl font-700 w-10 text-right shrink-0", color)}>
      {rank}
    </span>
  );
}

export default function Trending() {
  const [filter, setFilter] = useState<FilterType>("videos");

  const apiType = filter === "scrolls" ? "shorts" : filter === "videos" ? "videos" : "all";
  const { data, isLoading } = useGetTrending({ type: apiType as "shorts" | "videos" | "all", limit: 20 });

  const tabs: { key: FilterType; label: string }[] = [
    { key: "scrolls", label: "Scrolls" },
    { key: "videos", label: "Videos" },
    { key: "series", label: "Series" },
  ];

  const items = (data?.items ?? []).filter((item) => {
    if (filter === "scrolls") return item.contentType === "short";
    if (filter === "videos") return item.contentType === "video";
    return true;
  });

  return (
    <Layout>
      <div className="px-3 md:px-5 pt-5 pb-6">
        {/* Header */}
        <div className="flex items-center gap-3 mb-5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-orange-500 to-primary flex items-center justify-center shrink-0">
            <TrendingUp className="w-4.5 h-4.5 text-white" strokeWidth={2.5} />
          </div>
          <div>
            <h1 className="text-xl font-700 text-white">Trending</h1>
            <p className="text-xs text-gray-500">Top content right now</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setFilter(tab.key)}
              className={cn(
                "px-4 py-1.5 rounded-full text-sm font-semibold transition-all border",
                filter === tab.key
                  ? "bg-white text-black border-white"
                  : "bg-transparent text-gray-400 border-white/12 hover:border-white/25 hover:text-white"
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* List */}
        {isLoading ? (
          <div className="space-y-4">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="flex gap-3 animate-pulse">
                <div className="w-10 shrink-0" />
                <div className="w-40 md:w-52 aspect-video rounded-xl bg-white/6 shrink-0" />
                <div className="flex-1 space-y-2 py-1">
                  <div className="h-4 bg-white/6 rounded w-3/4" />
                  <div className="h-3 bg-white/6 rounded w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            {items.map((item) => {
              if (item.contentType === "video" && item.video) {
                const thumb = getImgUrl(item.video.thumbnailUrl, "1536440136628-849c177e76a1");
                return (
                  <Link
                    key={`video-${item.rank}`}
                    href={`/video/${item.video.id}`}
                    className="flex items-center gap-3 group"
                  >
                    <RankBadge rank={item.rank} />
                    <div className="gradient-border rounded-xl shrink-0 overflow-hidden w-36 md:w-52 aspect-video">
                      <div className="w-full h-full rounded-xl overflow-hidden">
                        <img
                          src={thumb}
                          alt={item.video.title}
                          className="w-full h-full object-cover group-hover:scale-104 transition-transform duration-400"
                        />
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-[13px] font-semibold text-white line-clamp-2 leading-snug group-hover:text-primary transition-colors">
                        {item.video.title}
                      </h3>
                      <p className="text-[11px] text-gray-500 mt-1.5">
                        {item.video.channel?.displayName}
                      </p>
                      <p className="text-[11px] text-gray-600 mt-0.5">
                        {formatViews(item.video.viewCount)} views
                      </p>
                    </div>
                  </Link>
                );
              }

              if (item.contentType === "short" && item.short) {
                const thumb = getImgUrl(item.short.thumbnailUrl, "1518173946091-aae33c4ba524");
                return (
                  <Link
                    key={`short-${item.rank}`}
                    href={`/scrolls?id=${item.short.id}`}
                    className="flex items-center gap-3 group"
                  >
                    <RankBadge rank={item.rank} />
                    <div className="gradient-border rounded-xl shrink-0 overflow-hidden w-20 md:w-28 aspect-[9/16]">
                      <div className="w-full h-full rounded-xl overflow-hidden">
                        <img
                          src={thumb}
                          alt={item.short.title}
                          className="w-full h-full object-cover group-hover:scale-104 transition-transform duration-400"
                        />
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <span className="text-[9px] font-700 tracking-widest text-primary uppercase mb-1 block">Scroll</span>
                      <h3 className="text-[13px] font-semibold text-white line-clamp-2 leading-snug group-hover:text-primary transition-colors">
                        {item.short.title}
                      </h3>
                      <p className="text-[11px] text-gray-500 mt-1.5">
                        {item.short.channel?.displayName}
                      </p>
                      <p className="text-[11px] text-gray-600 mt-0.5">
                        {formatViews(item.short.viewCount)} views
                      </p>
                    </div>
                  </Link>
                );
              }

              return null;
            })}

            {items.length === 0 && (
              <p className="text-center text-gray-600 py-16 text-sm">No trending {filter} right now.</p>
            )}
          </div>
        )}
      </div>
    </Layout>
  );
}
