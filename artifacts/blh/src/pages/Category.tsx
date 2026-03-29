import { useGetCategories, useGetVideos } from "@workspace/api-client-react";
import { Layout } from "@/components/Layout";
import { VideoCard, VideoSkeleton } from "@/components/Cards";
import { useState } from "react";
import { cn } from "@/lib/utils";

export default function Category() {
  const { data: categoriesData } = useGetCategories();
  const [activeCategory, setActiveCategory] = useState<string | undefined>(undefined);
  
  const { data: videosData, isLoading } = useGetVideos({ 
    category: activeCategory, 
    limit: 24 
  });

  return (
    <Layout>
      <div className="pt-6 pb-20">
        <h1 className="font-display text-4xl text-white mb-6 tracking-wide">Explore Categories</h1>
        
        <div className="flex flex-wrap gap-3 mb-10">
          <button
            onClick={() => setActiveCategory(undefined)}
            className={cn(
              "px-5 py-2.5 rounded-xl font-bold text-sm transition-all",
              !activeCategory ? "bg-primary text-white shadow-lg shadow-primary/30" : "bg-card text-gray-300 hover:bg-white/10 border border-white/10"
            )}
          >
            All
          </button>
          {categoriesData?.categories.map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={cn(
                "px-5 py-2.5 rounded-xl font-bold text-sm transition-all",
                activeCategory === cat ? "bg-primary text-white shadow-lg shadow-primary/30" : "bg-card text-gray-300 hover:bg-white/10 border border-white/10"
              )}
            >
              {cat}
            </button>
          ))}
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[...Array(12)].map((_, i) => <VideoSkeleton key={i} />)}
          </div>
        ) : videosData?.videos.length ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {videosData.videos.map(video => (
              <VideoCard key={video.id} video={video} />
            ))}
          </div>
        ) : (
          <div className="py-20 text-center text-gray-400">
            No videos found for this category.
          </div>
        )}
      </div>
    </Layout>
  );
}
