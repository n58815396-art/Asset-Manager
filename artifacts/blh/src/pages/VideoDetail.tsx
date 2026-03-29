import { useGetVideo, useCreateInteraction } from "@workspace/api-client-react";
import { Layout } from "@/components/Layout";
import { VideoCard } from "@/components/Cards";
import { formatViews, formatTimeAgo, getImgUrl, cn } from "@/lib/utils";
import { ThumbsUp, Share2, Bookmark, MessageSquare, Plus, BellRing } from "lucide-react";
import { useState } from "react";

export default function VideoDetail({ id }: { id: string }) {
  const { data: video, isLoading, isError } = useGetVideo(Number(id));
  const [isSubscribed, setIsSubscribed] = useState(false);
  const interactionMutation = useCreateInteraction();

  const handleAction = (type: 'like' | 'share' | 'save') => {
    interactionMutation.mutate({
      data: {
        userId: 1,
        type,
        contentId: Number(id),
        contentType: 'video'
      }
    });
  };

  if (isLoading) {
    return (
      <Layout>
        <div className="animate-pulse flex flex-col lg:flex-row gap-8 pt-6">
          <div className="w-full lg:w-2/3 xl:w-3/4">
            <div className="w-full aspect-video bg-white/5 rounded-2xl mb-6" />
            <div className="h-8 bg-white/5 rounded w-3/4 mb-4" />
            <div className="flex justify-between items-center mb-6">
              <div className="flex gap-4">
                <div className="w-12 h-12 rounded-full bg-white/5" />
                <div className="space-y-2">
                  <div className="w-32 h-4 bg-white/5 rounded" />
                  <div className="w-24 h-3 bg-white/5 rounded" />
                </div>
              </div>
            </div>
          </div>
          <div className="w-full lg:w-1/3 xl:w-1/4 flex flex-col gap-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="w-full h-24 bg-white/5 rounded-xl" />
            ))}
          </div>
        </div>
      </Layout>
    );
  }

  if (isError || !video) {
    return (
      <Layout>
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <h2 className="text-3xl font-display text-white mb-4">Video Not Found</h2>
          <p className="text-muted-foreground">The video you are looking for does not exist or was removed.</p>
        </div>
      </Layout>
    );
  }

  const thumbUrl = getImgUrl(video.thumbnailUrl, "1536440136628-849c177e76a1");

  return (
    <Layout>
      <div className="flex flex-col lg:flex-row gap-8 pt-4 pb-20">
        
        {/* Left Column: Player & Info */}
        <div className="w-full lg:w-[68%] xl:w-[72%]">
          {/* Player Mock */}
          <div className="w-full aspect-video bg-black rounded-2xl overflow-hidden shadow-2xl shadow-black relative group mb-6 border border-white/10">
            <img src={thumbUrl} alt="Player fallback" className="w-full h-full object-cover opacity-60" />
            <div className="absolute inset-0 flex items-center justify-center">
               <div className="w-20 h-20 bg-primary/90 rounded-full flex items-center justify-center cursor-pointer hover:scale-110 transition-transform shadow-[0_0_30px_rgba(229,9,20,0.5)]">
                  <div className="w-0 h-0 border-t-[12px] border-t-transparent border-l-[20px] border-l-white border-b-[12px] border-b-transparent ml-2" />
               </div>
            </div>
            {/* Fake progress bar */}
            <div className="absolute bottom-0 left-0 w-full h-1.5 bg-white/20">
              <div className="h-full bg-primary w-1/3 relative">
                <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 bg-primary rounded-full transform scale-0 group-hover:scale-100 transition-transform" />
              </div>
            </div>
          </div>

          <h1 className="text-2xl md:text-3xl font-bold text-white mb-4 leading-tight">
            {video.title}
          </h1>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            
            {/* Channel Info */}
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full overflow-hidden border border-white/20 shrink-0 cursor-pointer">
                {video.channel?.avatarUrl ? (
                  <img src={video.channel.avatarUrl} alt={video.channel.displayName} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-indigo-500 to-purple-600" />
                )}
              </div>
              <div className="flex flex-col">
                <span className="text-white font-bold cursor-pointer hover:text-gray-300 transition-colors">
                  {video.channel?.displayName}
                </span>
                <span className="text-sm text-gray-400">
                  {formatViews(video.channel?.followerCount)} subscribers
                </span>
              </div>
              <button 
                onClick={() => setIsSubscribed(!isSubscribed)}
                className={cn(
                  "ml-4 px-5 py-2 rounded-full font-bold text-sm transition-all duration-300 flex items-center gap-2",
                  isSubscribed 
                    ? "bg-white/10 text-white hover:bg-white/20" 
                    : "bg-white text-black hover:bg-gray-200"
                )}
              >
                {isSubscribed ? <><BellRing className="w-4 h-4"/> Subscribed</> : 'Subscribe'}
              </button>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2 overflow-x-auto hide-scrollbar pb-2 sm:pb-0">
              <button 
                onClick={() => handleAction('like')}
                className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 rounded-full text-white text-sm font-semibold transition-colors whitespace-nowrap border border-white/5"
              >
                <ThumbsUp className="w-4 h-4" /> {formatViews(video.likeCount)}
              </button>
              <button 
                onClick={() => handleAction('share')}
                className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 rounded-full text-white text-sm font-semibold transition-colors whitespace-nowrap border border-white/5"
              >
                <Share2 className="w-4 h-4" /> Share
              </button>
              <button 
                onClick={() => handleAction('save')}
                className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 rounded-full text-white text-sm font-semibold transition-colors whitespace-nowrap border border-white/5"
              >
                <Bookmark className="w-4 h-4" /> Save
              </button>
            </div>
          </div>

          {/* Description Box */}
          <div className="bg-white/5 border border-white/10 rounded-2xl p-4 hover:bg-white/10 transition-colors cursor-pointer">
            <div className="flex gap-4 text-sm font-bold text-white mb-2">
              <span>{formatViews(video.viewCount)} views</span>
              <span>{formatTimeAgo(video.createdAt)}</span>
            </div>
            <p className="text-sm text-gray-200 leading-relaxed whitespace-pre-wrap">
              {video.description || "No description provided."}
            </p>
          </div>

          {/* Series Box (If applicable) */}
          {video.series && (
            <div className="mt-8 p-6 rounded-2xl bg-gradient-to-r from-primary/20 to-black border border-primary/30 relative overflow-hidden">
              <div className="absolute -right-10 -top-10 w-40 h-40 bg-primary/20 blur-3xl rounded-full" />
              <h3 className="font-display text-2xl text-white mb-2">Part of Series: {video.series.title}</h3>
              <p className="text-gray-400 text-sm mb-4">Season {video.sessionNumber} • Episode {video.episodeNumber}</p>
              <div className="flex gap-4">
                <button className="px-6 py-2 bg-primary text-white font-bold rounded-lg hover:bg-primary/90 transition-colors">
                  Next Episode
                </button>
                <button className="px-6 py-2 bg-white/10 text-white font-bold rounded-lg hover:bg-white/20 transition-colors">
                  View Series
                </button>
              </div>
            </div>
          )}

          {/* Comments Section */}
          <div className="mt-8">
            <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
              <MessageSquare className="w-5 h-5" />
              {video.commentCount} Comments
            </h3>
            
            <div className="flex gap-4 mb-8">
              <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-accent to-primary shrink-0" />
              <div className="flex-1 border-b border-white/20 pb-2 focus-within:border-primary transition-colors">
                <input 
                  type="text" 
                  placeholder="Add a comment..." 
                  className="w-full bg-transparent outline-none text-white text-sm"
                />
              </div>
            </div>

            <div className="space-y-6">
              {video.comments?.map(comment => (
                <div key={comment.id} className="flex gap-4">
                   <div className="w-10 h-10 rounded-full bg-gray-800 shrink-0 overflow-hidden">
                     {comment.user.avatarUrl && <img src={comment.user.avatarUrl} alt="Avatar" className="w-full h-full object-cover" />}
                   </div>
                   <div>
                     <div className="flex items-center gap-2 mb-1">
                       <span className="text-sm font-bold text-white">@{comment.user.displayName}</span>
                       <span className="text-xs text-gray-500">{formatTimeAgo(comment.createdAt)}</span>
                     </div>
                     <p className="text-sm text-gray-200">{comment.content}</p>
                     <div className="flex items-center gap-4 mt-2">
                       <button className="flex items-center gap-1 text-xs font-semibold text-gray-400 hover:text-white transition-colors">
                         <ThumbsUp className="w-3 h-3" /> {comment.likeCount}
                       </button>
                       <button className="text-xs font-semibold text-gray-400 hover:text-white transition-colors">Reply</button>
                     </div>
                   </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Suggested */}
        <div className="w-full lg:w-[32%] xl:w-[28%] flex flex-col gap-4">
          <h3 className="font-display text-2xl text-white mb-2 tracking-wide">Up Next</h3>
          {video.suggestedVideos?.map(suggested => (
            <div key={suggested.id} className="flex gap-3 group cursor-pointer">
              <div className="w-40 aspect-video rounded-xl overflow-hidden bg-card shrink-0 relative border border-white/5">
                <img src={getImgUrl(suggested.thumbnailUrl, "1536440136628-849c177e76a1")} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                <div className="absolute bottom-1 right-1 bg-black/80 text-[10px] text-white px-1.5 rounded font-medium backdrop-blur-sm">
                  {formatDuration(suggested.duration)}
                </div>
              </div>
              <div className="flex flex-col py-1">
                <h4 className="text-sm font-semibold text-white line-clamp-2 leading-tight group-hover:text-primary transition-colors">
                  {suggested.title}
                </h4>
                <p className="text-xs text-gray-400 mt-1">{suggested.channel?.displayName}</p>
                <p className="text-[11px] text-gray-500 mt-0.5">{formatViews(suggested.viewCount)} views</p>
              </div>
            </div>
          ))}
        </div>
        
      </div>
    </Layout>
  );
}
