import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";

import Home from "@/pages/Home";
import Search from "@/pages/Search";
import Scrolls from "@/pages/Scrolls";
import Trending from "@/pages/Trending";
import Category from "@/pages/Category";
import Newest from "@/pages/Newest";
import VideoDetail from "@/pages/VideoDetail";
import Profile from "@/pages/Profile";
import Upload from "@/pages/Upload";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
      staleTime: 5 * 60 * 1000,
    }
  }
});

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/search" component={Search} />
      <Route path="/scrolls" component={Scrolls} />
      <Route path="/trending" component={Trending} />
      <Route path="/category" component={Category} />
      <Route path="/newest" component={Newest} />
      <Route path="/video/:id">
        {(params) => <VideoDetail id={params.id} />}
      </Route>
      <Route path="/profile/:id">
        {(params) => <Profile id={params.id} />}
      </Route>
      <Route path="/upload" component={Upload} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
