import { useGetHomeFeed, type Video } from "@workspace/api-client-react";
import { Layout } from "@/components/Layout";
import { VideoCard, ShortCard, VideoSkeleton, ShortSkeleton } from "@/components/Cards";
import { ChevronRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect, useRef } from "react";
import { Link } from "wouter";
import { cn, getImgUrl } from "@/lib/utils";

const TOTAL_BANNER = 10;

function Banner({ videos }: { videos: Video[] }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [dragging, setDragging] = useState(false);
  const startX = useRef(0);
  const count = Math.min(videos.length, TOTAL_BANNER);

  useEffect(() => {
    if (!count) return;
    const id = setInterval(() => setCurrentIndex((p) => (p + 1) % count), 4000);
    return () => clearInterval(id);
  }, [count]);

  const prev = () => setCurrentIndex((p) => (p - 1 + count) % count);
  const next = () => setCurrentIndex((p) => (p + 1) % count);

  const onTouchStart = (e: React.TouchEvent) => { startX.current = e.touches[0].clientX; };
  const onTouchEnd = (e: React.TouchEvent) => {
    const diff = startX.current - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 40) diff > 0 ? next() : prev();
  };
  const onMouseDown = (e: React.MouseEvent) => { setDragging(false); startX.current = e.clientX; };
  const onMouseUp = (e: React.MouseEvent) => {
    const diff = startX.current - e.clientX;
    if (Math.abs(diff) > 40) { setDragging(true); diff > 0 ? next() : prev(); }
  };

  if (!count) {
    return <div className="w-full aspect-video bg-white/5 animate-pulse mb-6" />;
  }

  const active = videos[currentIndex];
  const bgUrl = getImgUrl(active.thumbnailUrl, "1485846234645-a62644f84728");

  return (
    <div
      className="relative w-full aspect-video overflow-hidden select-none"
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      onMouseDown={onMouseDown}
      onMouseUp={onMouseUp}
    >
      <AnimatePresence mode="wait">
        <motion.img
          key={active.id}
          src={bgUrl}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6 }}
          className="absolute inset-0 w-full h-full object-cover"
          draggable={false}
        />
      </AnimatePresence>

      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

      {/* Title — small, bottom-left, subtle */}
      <Link
        href={`/video/${active.id}`}
        className={cn("absolute bottom-10 left-4 md:left-6 z-10 max-w-[60%]", dragging && "pointer-events-none")}
      >
        <motion.p
          key={`title-${active.id}`}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="text-sm md:text-base font-semibold text-white text-shadow line-clamp-1"
        >
          {active.title}
        </motion.p>
        {active.channel && (
          <p className="text-[11px] text-gray-300/80 mt-0.5 text-shadow">{active.channel.displayName}</p>
        )}
      </Link>

      {/* Dots — bottom center */}
      <div className="absolute bottom-3 left-0 right-0 flex justify-center gap-1.5 z-10">
        {Array.from({ length: count }).map((_, i) => (
          <button
            key={i}
            onClick={() => setCurrentIndex(i)}
            className={cn(
              "h-1.5 rounded-full transition-all duration-300",
              i === currentIndex ? "w-5 bg-white" : "w-1.5 bg-white/35 hover:bg-white/60"
            )}
          />
        ))}
      </div>
    </div>
  );
}

function SectionHeader({ title, href }: { title: string; href: string }) {
  return (
    <div className="flex items-center justify-between mb-3">
      <h2 className="text-[15px] font-semibold text-white">{title}</h2>
      <Link href={href} className="flex items-center text-[12px] text-primary hover:text-primary/80 transition-colors font-medium">
        View all <ChevronRight className="w-3.5 h-3.5 ml-0.5" />
      </Link>
    </div>
  );
}

export default function Home() {
  const { data, isLoading } = useGetHomeFeed({ userId: 1 });

  const videos = data?.videos ?? [];
  const shorts = data?.shorts ?? [];

  const block1Shorts = shorts.slice(0, 4);
  const block1Videos = videos.slice(0, 6);
  const block2Shorts = shorts.slice(4, 8);
  const block2Videos = videos.slice(6, 12);

  return (
    <Layout>
      <div className="pb-4">
        {/* Banner — full width, no horizontal padding */}
        <div className="mb-5">
          <Banner videos={data?.banner ?? []} />
        </div>

        <div className="px-3 md:px-4 space-y-8">
          {isLoading ? (
            <>
              <section>
                <div className="h-5 w-24 bg-white/6 rounded mb-3 animate-pulse" />
                <div className="grid grid-cols-2 gap-2.5">
                  {[...Array(4)].map((_, i) => <ShortSkeleton key={i} />)}
                </div>
              </section>
              <section>
                <div className="h-5 w-32 bg-white/6 rounded mb-3 animate-pulse" />
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {[...Array(6)].map((_, i) => <VideoSkeleton key={i} />)}
                </div>
              </section>
            </>
          ) : (
            <>
              {/* Block 1: 4 Scrolls (2×2) */}
              {block1Shorts.length > 0 && (
                <section>
                  <SectionHeader title="Scrolls" href="/scrolls" />
                  <div className="grid grid-cols-2 gap-2.5">
                    {block1Shorts.map((s) => <ShortCard key={s.id} short={s} />)}
                  </div>
                </section>
              )}

              {/* Block 1: 6 Long Videos */}
              {block1Videos.length > 0 && (
                <section>
                  <SectionHeader title="For You" href="/newest" />
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-4 gap-y-6">
                    {block1Videos.map((v) => <VideoCard key={v.id} video={v} />)}
                  </div>
                </section>
              )}

              {/* Block 2: 4 More Scrolls */}
              {block2Shorts.length > 0 && (
                <section>
                  <SectionHeader title="Trending Scrolls" href="/scrolls" />
                  <div className="grid grid-cols-2 gap-2.5">
                    {block2Shorts.map((s) => <ShortCard key={s.id} short={s} />)}
                  </div>
                </section>
              )}

              {/* Block 2: 6 More Videos */}
              {block2Videos.length > 0 && (
                <section>
                  <SectionHeader title="More to Watch" href="/newest" />
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-4 gap-y-6">
                    {block2Videos.map((v) => <VideoCard key={v.id} video={v} />)}
                  </div>
                </section>
              )}
            </>
          )}
        </div>
      </div>
    </Layout>
  );
}
