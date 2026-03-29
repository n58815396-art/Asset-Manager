import { useGetShorts, useCreateInteraction, type Short } from "@workspace/api-client-react";
import { Layout } from "@/components/Layout";
import { Heart, MessageCircle, Share2, Bookmark, Music, ChevronLeft } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { formatViews, getImgUrl, cn } from "@/lib/utils";
import { Link } from "wouter";
import { BottomNav } from "@/components/Navigation";

function ActionBtn({
  icon: Icon,
  label,
  active,
  onClick,
}: {
  icon: React.ElementType;
  label: string;
  active?: boolean;
  onClick?: () => void;
}) {
  return (
    <button onClick={onClick} className="flex flex-col items-center gap-1 group">
      <div className={cn(
        "w-11 h-11 rounded-full flex items-center justify-center transition-all",
        active ? "bg-primary/20" : "bg-black/45 group-hover:bg-white/15 backdrop-blur-sm"
      )}>
        <Icon className={cn("w-5 h-5", active ? "text-primary fill-primary" : "text-white")} />
      </div>
      <span className="text-white text-[10px] font-medium drop-shadow-md">{label}</span>
    </button>
  );
}

function ShortPlayer({ short, isActive }: { short: Short; isActive: boolean }) {
  const [isLiked, setIsLiked] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [showFull, setShowFull] = useState(false);
  const interactionMutation = useCreateInteraction();

  const handle = (type: "like" | "save" | "share" | "comment") => {
    if (type === "like") setIsLiked((p) => !p);
    if (type === "save") setIsSaved((p) => !p);
    interactionMutation.mutate({
      data: { userId: "1", type, contentId: short.id, contentType: "short" },
    });
  };

  const thumbUrl = getImgUrl(short.thumbnailUrl, "1518173946091-aae33c4ba524");

  return (
    <div className="relative w-full h-[100dvh] snap-start snap-always bg-black overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0">
        <img
          src={thumbUrl}
          alt={short.title}
          className={cn(
            "w-full h-full object-cover transition-transform duration-[8s] ease-linear",
            isActive ? "scale-110" : "scale-100"
          )}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-black/25" />
      </div>

      {/* Right action bar — vertically centered toward bottom */}
      <div className="absolute right-3 bottom-24 flex flex-col items-center gap-5 z-20">
        <ActionBtn
          icon={Heart}
          label={formatViews(short.likeCount + (isLiked ? 1 : 0))}
          active={isLiked}
          onClick={() => handle("like")}
        />
        <ActionBtn
          icon={MessageCircle}
          label={formatViews(short.commentCount)}
          onClick={() => handle("comment")}
        />
        <ActionBtn
          icon={Bookmark}
          label="Save"
          active={isSaved}
          onClick={() => handle("save")}
        />
        <ActionBtn
          icon={Share2}
          label="Share"
          onClick={() => handle("share")}
        />
      </div>

      {/* Bottom info — title, username, caption, music */}
      <div className="absolute bottom-16 left-4 right-16 z-20 space-y-2">
        {/* Channel */}
        <Link href={`/profile/${short.channel?.id}`} className="flex items-center gap-2 group w-max">
          <div className="w-8 h-8 rounded-full bg-gray-800 border border-white/20 overflow-hidden shrink-0">
            {short.channel?.avatarUrl && (
              <img src={short.channel.avatarUrl} alt={short.channel.displayName} className="w-full h-full object-cover" />
            )}
          </div>
          <span className="text-white text-[13px] font-semibold text-shadow group-hover:underline">
            @{short.channel?.username ?? short.channel?.displayName}
          </span>
          <span className="text-[10px] font-700 text-black bg-white px-2 py-0.5 rounded-full ml-1">Follow</span>
        </Link>

        {/* Title + caption */}
        <div>
          <p className={cn("text-white text-[13px] text-shadow leading-snug", !showFull && "line-clamp-2")}>
            {short.title}
            {short.description ? ` ${short.description}` : ""}
          </p>
          <button onClick={() => setShowFull((p) => !p)} className="text-white/50 text-[11px] font-medium mt-0.5">
            {showFull ? "less" : "more"}
          </button>
        </div>

        {/* Music pill */}
        <div className="flex items-center gap-1.5 px-2.5 py-1 bg-black/45 backdrop-blur-md rounded-full w-max border border-white/10 max-w-[200px]">
          <Music className="w-3 h-3 text-white shrink-0" />
          <span className="text-white text-[10px] truncate">
            {short.musicTitle ?? `Original · ${short.channel?.displayName}`}
          </span>
        </div>
      </div>
    </div>
  );
}

export default function Scrolls() {
  const { data, isLoading } = useGetShorts({ page: 1, limit: 15 });
  const [activeIndex, setActiveIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const onScroll = () => {
      const idx = Math.round(el.scrollTop / window.innerHeight);
      setActiveIndex(idx);
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="relative bg-black">
      {/* Back button */}
      <Link
        href="/"
        className="fixed top-4 left-4 z-50 w-9 h-9 bg-black/50 backdrop-blur-sm rounded-full flex items-center justify-center text-white hover:bg-white/15 transition-colors border border-white/10"
      >
        <ChevronLeft className="w-5 h-5" />
      </Link>

      {/* Scroll container */}
      <div
        ref={containerRef}
        className="w-full h-[100dvh] overflow-y-auto snap-y snap-mandatory hide-scrollbar"
      >
        {isLoading ? (
          <div className="w-full h-[100dvh] flex items-center justify-center">
            <div className="w-10 h-10 rounded-full border-2 border-primary border-t-transparent animate-spin" />
          </div>
        ) : (
          data?.shorts.map((short, i) => (
            <ShortPlayer key={short.id} short={short} isActive={i === activeIndex} />
          ))
        )}
      </div>

      {/* Bottom nav always visible */}
      <BottomNav />
    </div>
  );
}
