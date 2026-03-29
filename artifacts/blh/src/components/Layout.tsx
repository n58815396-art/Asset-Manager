import { ReactNode } from "react";
import { TopNav, BottomNav, DesktopSidebar } from "./Navigation";
import { BottomNav as ScrollsBottomNav } from "./Navigation";

interface LayoutProps {
  children: ReactNode;
  hideNavs?: boolean;
  showBottomNavAlways?: boolean;
}

export function Layout({ children, hideNavs = false, showBottomNavAlways = false }: LayoutProps) {
  if (hideNavs && !showBottomNavAlways) {
    return <main className="min-h-screen bg-background text-foreground">{children}</main>;
  }

  if (hideNavs && showBottomNavAlways) {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <main>{children}</main>
        <BottomNav />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <TopNav />
      <DesktopSidebar />
      <main className="flex-1 pt-14 pb-14 md:pb-0 md:pl-52">
        {children}
      </main>
      <BottomNav />
    </div>
  );
}
