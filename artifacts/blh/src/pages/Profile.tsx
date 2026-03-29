import { useGetUser, useGetUserVideos, useGetUserShorts } from "@workspace/api-client-react";
import { Layout } from "@/components/Layout";
import { VideoCard, ShortCard } from "@/components/Cards";
import { Settings, Verified, Video, Film, Grid } from "lucide-react";
import { useState } from "react";
import { cn, formatViews } from "@/lib/utils";

export default function Profile({ id }: { id: string }) {
  const { data: user, isLoading: isUserLoading } = useGetUser(Number(id));
  const { data: videosData } = useGetUserVideos(Number(id));
  const { data: shortsData } = useGetUserShorts(Number(id));
  
  const [activeTab, setActiveTab] = useState<'videos' | 'shorts'>('videos');

  if (isUserLoading) {
    return (
      <Layout>
        <div className="pt-10 animate-pulse">
           <div className="w-32 h-32 rounded-full bg-white/5 mx-auto mb-6" />
           <div className="w-48 h-6 bg-white/5 rounded mx-auto mb-4" />
           <div className="w-64 h-4 bg-white/5 rounded mx-auto" />
        </div>
      </Layout>
    );
  }

  if (!user) return <Layout><div className="py-20 text-center">User not found</div></Layout>;

  return (
    <Layout>
      <div className="max-w-5xl mx-auto pt-10 pb-20">
        
        {/* Profile Header */}
        <div className="flex flex-col md:flex-row items-center md:items-start gap-8 mb-16">
          <div className="w-32 h-32 md:w-40 md:h-40 rounded-full border-4 border-card shadow-2xl overflow-hidden shrink-0 relative">
             {user.avatarUrl ? (
               <img src={user.avatarUrl} alt={user.displayName} className="w-full h-full object-cover" />
             ) : (
               <div className="w-full h-full bg-gradient-to-tr from-primary to-purple-600" />
             )}
          </div>
          
          <div className="flex-1 text-center md:text-left">
            <div className="flex flex-col md:flex-row md:items-center gap-4 mb-4">
              <h1 className="text-3xl font-bold text-white flex items-center justify-center md:justify-start gap-2">
                {user.displayName}
                {user.isVerified && <Verified className="w-6 h-6 text-blue-500 fill-blue-500/20" />}
              </h1>
              <div className="flex gap-2 justify-center md:justify-start">
                <button className="px-6 py-2 bg-white text-black font-bold rounded-xl hover:bg-gray-200 transition-colors">Follow</button>
                <button className="p-2 bg-white/10 text-white rounded-xl hover:bg-white/20 transition-colors">
                  <Settings className="w-5 h-5" />
                </button>
              </div>
            </div>
            
            <p className="text-gray-400 text-lg mb-4">@{user.username}</p>
            
            <div className="flex items-center justify-center md:justify-start gap-6 text-sm font-medium mb-4">
              <div className="flex flex-col md:flex-row md:gap-1.5 items-center">
                <span className="text-xl md:text-base font-bold text-white">{formatViews(user.videoCount + user.shortCount)}</span>
                <span className="text-gray-500">posts</span>
              </div>
              <div className="flex flex-col md:flex-row md:gap-1.5 items-center">
                <span className="text-xl md:text-base font-bold text-white">{formatViews(user.followerCount)}</span>
                <span className="text-gray-500">followers</span>
              </div>
              <div className="flex flex-col md:flex-row md:gap-1.5 items-center">
                <span className="text-xl md:text-base font-bold text-white">{formatViews(user.followingCount)}</span>
                <span className="text-gray-500">following</span>
              </div>
            </div>
            
            <p className="text-gray-300 max-w-lg mx-auto md:mx-0 whitespace-pre-wrap leading-relaxed">
              {user.bio || "No bio provided yet. Welcome to my BLH channel!"}
            </p>
          </div>
        </div>

        {/* Tabs */}
        <div className="border-t border-white/10 flex justify-center mb-8">
          <button 
            onClick={() => setActiveTab('videos')}
            className={cn(
              "flex items-center gap-2 px-8 py-4 font-bold text-sm tracking-widest uppercase transition-all border-t-2 -mt-px",
              activeTab === 'videos' ? "border-primary text-white" : "border-transparent text-gray-500 hover:text-gray-300"
            )}
          >
            <Video className="w-4 h-4" /> Videos
          </button>
          <button 
            onClick={() => setActiveTab('shorts')}
            className={cn(
              "flex items-center gap-2 px-8 py-4 font-bold text-sm tracking-widest uppercase transition-all border-t-2 -mt-px",
              activeTab === 'shorts' ? "border-primary text-white" : "border-transparent text-gray-500 hover:text-gray-300"
            )}
          >
            <Film className="w-4 h-4" /> Scrolls
          </button>
        </div>

        {/* Content */}
        {activeTab === 'videos' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {videosData?.videos.map(video => <VideoCard key={video.id} video={video} />)}
            {!videosData?.videos.length && <p className="col-span-full text-center text-gray-500 py-10">No videos uploaded yet.</p>}
          </div>
        )}

        {activeTab === 'shorts' && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {shortsData?.shorts.map(short => <ShortCard key={short.id} short={short} />)}
            {!shortsData?.shorts.length && <p className="col-span-full text-center text-gray-500 py-10">No scrolls uploaded yet.</p>}
          </div>
        )}

      </div>
    </Layout>
  );
}
