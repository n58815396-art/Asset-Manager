import { useGetVideos, GetVideosSortBy } from "@workspace/api-client-react";
import { Layout } from "@/components/Layout";
import { VideoCard, VideoSkeleton } from "@/components/Cards";
import { Sparkles } from "lucide-react";

export default function Newest() {
  const { data, isLoading } = useGetVideos({ sortBy: GetVideosSortBy.newest, limit: 24 });

  return (
    <Layout>
      <div className="pt-6 pb-20">
        <div className="flex items-center gap-3 mb-8">
          <Sparkles className="w-8 h-8 text-primary" />
          <h1 className="font-display text-4xl text-white tracking-wide">New Releases</h1>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[...Array(12)].map((_, i) => <VideoSkeleton key={i} />)}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {data?.videos.map(video => (
              <VideoCard key={video.id} video={video} />
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
