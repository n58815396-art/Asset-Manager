import { useSearch, useGetSearchPreview, SearchType } from "@workspace/api-client-react";
import { Layout } from "@/components/Layout";
import { ShortCard, VideoCard } from "@/components/Cards";
import { useState, useEffect } from "react";
import { Search as SearchIcon, X, Clock } from "lucide-react";
import { cn, getImgUrl, formatViews, formatTimeAgo } from "@/lib/utils";

export default function Search() {
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [isFocused, setIsFocused] = useState(false);
  const recentSearches = ["Cinematic lighting", "Travel vlog", "Fitness tips"];

  const { data: previewData, isLoading: isPreviewLoading } = useGetSearchPreview();
  const { data: searchData, isLoading: isSearchLoading } = useSearch(
    { q: debouncedQuery, type: SearchType.all, page: 1 },
    { query: { enabled: debouncedQuery.length > 1 } }
  );

  useEffect(() => {
    const id = setTimeout(() => setDebouncedQuery(query), 450);
    return () => clearTimeout(id);
  }, [query]);

  const isSearching = debouncedQuery.length > 1;

  return (
    <Layout>
      <div className="px-3 md:px-5 pt-4 pb-6">
        {/* Search bar */}
        <div className="mb-5">
          <div className={cn(
            "flex items-center gap-2.5 bg-white/5 border rounded-xl px-3 py-2.5 transition-all",
            isFocused ? "border-primary/50" : "border-white/8"
          )}>
            <SearchIcon className={cn("w-4.5 h-4.5 shrink-0 transition-colors", isFocused ? "text-primary" : "text-gray-500")} />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onFocus={() => setIsFocused(true)}
              onBlur={() => setTimeout(() => setIsFocused(false), 150)}
              placeholder="Search videos, scrolls, creators…"
              className="flex-1 bg-transparent outline-none text-white text-sm placeholder:text-gray-600 font-medium"
            />
            {query && (
              <button onClick={() => { setQuery(""); setDebouncedQuery(""); }} className="text-gray-500 hover:text-white transition-colors">
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Recent suggestions dropdown */}
          {isFocused && !query && (
            <div className="mt-1.5 bg-[#111] border border-white/8 rounded-xl overflow-hidden shadow-lg">
              <p className="text-[10px] font-700 text-gray-600 uppercase tracking-wider px-3 pt-3 pb-1.5">Recent</p>
              {recentSearches.map((term) => (
                <button
                  key={term}
                  onClick={() => setQuery(term)}
                  className="flex items-center gap-2.5 w-full px-3 py-2.5 text-left hover:bg-white/5 transition-colors"
                >
                  <Clock className="w-3.5 h-3.5 text-gray-500 shrink-0" />
                  <span className="text-sm text-gray-300">{term}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Results view */}
        {isSearching ? (
          <div>
            <p className="text-sm text-gray-500 mb-4">
              Results for <span className="text-white font-semibold">"{debouncedQuery}"</span>
            </p>

            {isSearchLoading ? (
              <div className="grid grid-cols-3 gap-2">
                {[...Array(9)].map((_, i) => (
                  <div key={i} className="aspect-[9/16] rounded-xl bg-white/6 animate-pulse" />
                ))}
              </div>
            ) : searchData && (searchData.shorts?.length > 0 || searchData.videos?.length > 0) ? (
              <div className="space-y-8">
                {searchData.shorts && searchData.shorts.length > 0 && (
                  <section>
                    <h3 className="text-[13px] font-600 text-white mb-3">Scrolls</h3>
                    <div className="grid grid-cols-3 gap-2">
                      {searchData.shorts.map((s) => <ShortCard key={s.id} short={s} />)}
                    </div>
                  </section>
                )}
                {searchData.videos && searchData.videos.length > 0 && (
                  <section>
                    <h3 className="text-[13px] font-600 text-white mb-3">Videos</h3>
                    <div className="flex flex-col gap-3">
                      {searchData.videos.map((v) => {
                        const thumb = getImgUrl(v.thumbnailUrl, "1536440136628-849c177e76a1");
                        return (
                          <div key={v.id} className="flex gap-3 group cursor-pointer">
                            <div className="w-36 md:w-48 aspect-video rounded-xl overflow-hidden shrink-0 bg-card">
                              <img src={thumb} alt={v.title} className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-300" />
                            </div>
                            <div className="flex-1 min-w-0 py-0.5">
                              <h4 className="text-[13px] font-semibold text-white line-clamp-2 leading-snug">{v.title}</h4>
                              <p className="text-[11px] text-gray-500 mt-1">{v.channel?.displayName}</p>
                              <p className="text-[11px] text-gray-600 mt-0.5">{formatViews(v.viewCount)} views · {formatTimeAgo(v.createdAt)}</p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </section>
                )}
                {searchData.users && searchData.users.length > 0 && (
                  <section>
                    <h3 className="text-[13px] font-600 text-white mb-3">Creators</h3>
                    <div className="flex flex-col gap-2">
                      {searchData.users.map((u) => (
                        <div key={u.id} className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-white/5 transition-colors">
                          <div className="w-10 h-10 rounded-full bg-card overflow-hidden shrink-0 border border-white/8">
                            {u.avatarUrl && <img src={u.avatarUrl} alt={u.displayName} className="w-full h-full object-cover" />}
                          </div>
                          <div>
                            <p className="text-[13px] font-semibold text-white">{u.displayName}</p>
                            <p className="text-[11px] text-gray-500">@{u.username}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>
                )}
              </div>
            ) : (
              <p className="text-center text-gray-600 py-16 text-sm">No results for "{debouncedQuery}"</p>
            )}
          </div>
        ) : (
          /* Default: 3-column scrolls grid */
          <div>
            <h2 className="text-[15px] font-600 text-white mb-3">Explore Scrolls</h2>
            {isPreviewLoading ? (
              <div className="grid grid-cols-3 gap-2">
                {[...Array(12)].map((_, i) => (
                  <div key={i} className="aspect-[9/16] rounded-xl bg-white/6 animate-pulse" />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-2">
                {previewData?.reels?.map((reel) => (
                  <ShortCard key={reel.id} short={reel} />
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </Layout>
  );
}
