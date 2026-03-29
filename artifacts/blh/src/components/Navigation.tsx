import { Link, useLocation } from "wouter";
import { Home, Film, TrendingUp, User, Search, Play, Plus, Upload } from "lucide-react";
import { cn } from "@/lib/utils";

export function TopNav() {
  return (
    <header className="fixed top-0 w-full z-50 bg-[#0d0d0d]/95 backdrop-blur-md border-b border-white/5 h-14 flex items-center">
      <div className="flex items-center justify-between px-4 w-full md:hidden">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
            <Play fill="currentColor" className="w-4 h-4 text-white ml-0.5" />
          </div>
          <span className="font-display text-lg font-600 text-white">BLH</span>
        </Link>
        <div className="flex items-center gap-1">
          <Link href="/upload" className="p-2 text-gray-400 hover:text-white transition-colors">
            <Upload className="w-5 h-5" />
          </Link>
          <Link href="/search" className="p-2 text-gray-400 hover:text-white transition-colors">
            <Search className="w-5 h-5" />
          </Link>
        </div>
      </div>
      <div className="hidden md:flex items-center justify-between px-5 w-full">
        <div />
        <Link href="/search" className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white/5 hover:bg-white/8 border border-white/8 transition-colors text-gray-400 hover:text-white text-sm w-48">
          <Search className="w-4 h-4 shrink-0" />
          <span>Search</span>
        </Link>
      </div>
    </header>
  );
}

export function BottomNav() {
  const [location] = useLocation();

  const leftItems = [
    { href: "/", icon: Home, label: "Home" },
    { href: "/search", icon: Search, label: "Search" },
  ];

  const rightItems = [
    { href: "/scrolls", icon: Film, label: "Scrolls" },
    { href: "/profile/1", icon: User, label: "Profile" },
  ];

  const isUploadActive = location === "/upload";

  return (
    <nav className="fixed bottom-0 w-full z-50 bg-[#0d0d0d]/98 backdrop-blur-md border-t border-white/5 h-14">
      <div className="flex justify-around items-center h-full px-1">
        {leftItems.map((item) => {
          const isActive = location === item.href || (item.href !== "/" && location.startsWith(item.href));
          const Icon = item.icon;
          return (
            <Link key={item.href} href={item.href} className="flex flex-col items-center gap-0.5 flex-1 py-2">
              <Icon
                className={cn("w-5 h-5 transition-colors", isActive ? "text-primary" : "text-gray-500")}
                strokeWidth={isActive ? 2.5 : 1.8}
              />
              <span className={cn("text-[9px] font-medium transition-colors tracking-wide", isActive ? "text-primary" : "text-gray-600")}>
                {item.label}
              </span>
            </Link>
          );
        })}

        <Link href="/upload" className="flex flex-col items-center flex-1 py-1">
          <div className={cn(
            "w-9 h-9 rounded-xl flex items-center justify-center transition-all",
            isUploadActive
              ? "bg-primary shadow-lg shadow-primary/30"
              : "bg-white/10 hover:bg-white/18"
          )}>
            <Plus className="w-5 h-5 text-white" strokeWidth={2.5} />
          </div>
          <span className={cn("text-[9px] font-medium transition-colors tracking-wide mt-0.5", isUploadActive ? "text-primary" : "text-gray-600")}>
            Upload
          </span>
        </Link>

        {rightItems.map((item) => {
          const isActive = location === item.href || (item.href !== "/" && location.startsWith(item.href));
          const Icon = item.icon;
          return (
            <Link key={item.href} href={item.href} className="flex flex-col items-center gap-0.5 flex-1 py-2">
              <Icon
                className={cn("w-5 h-5 transition-colors", isActive ? "text-primary" : "text-gray-500")}
                strokeWidth={isActive ? 2.5 : 1.8}
              />
              <span className={cn("text-[9px] font-medium transition-colors tracking-wide", isActive ? "text-primary" : "text-gray-600")}>
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

export function DesktopSidebar() {
  const [location] = useLocation();

  const navItems = [
    { href: "/", icon: Home, label: "Home" },
    { href: "/search", icon: Search, label: "Search" },
    { href: "/scrolls", icon: Film, label: "Scrolls" },
    { href: "/trending", icon: TrendingUp, label: "Trending" },
    { href: "/profile/1", icon: User, label: "Profile" },
  ];

  const isUploadActive = location === "/upload";

  return (
    <aside className="hidden md:flex flex-col fixed left-0 top-0 h-full w-52 bg-[#0d0d0d] border-r border-white/5 z-40 pt-14">
      <div className="p-4 flex flex-col h-full">
        <Link href="/" className="flex items-center gap-2.5 mb-6 px-2 pt-2">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center shrink-0">
            <Play fill="currentColor" className="w-4 h-4 text-white ml-0.5" />
          </div>
          <span className="font-display text-lg font-600 text-white">BLH</span>
        </Link>
        <div className="flex flex-col gap-1 flex-1">
          {navItems.map((item) => {
            const isActive = location === item.href || (item.href !== "/" && location.startsWith(item.href));
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all text-sm font-medium",
                  isActive
                    ? "bg-primary/12 text-primary"
                    : "text-gray-400 hover:bg-white/5 hover:text-white"
                )}
              >
                <Icon className="w-4.5 h-4.5 shrink-0" strokeWidth={isActive ? 2.5 : 1.8} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>

        <div className="pb-4">
          <Link
            href="/upload"
            className={cn(
              "flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all text-sm font-semibold",
              isUploadActive
                ? "bg-primary text-white shadow-lg shadow-primary/25"
                : "bg-primary/15 text-primary hover:bg-primary/25"
            )}
          >
            <Plus className="w-4.5 h-4.5 shrink-0" strokeWidth={2.5} />
            <span>Upload Video</span>
          </Link>
        </div>
      </div>
    </aside>
  );
}
