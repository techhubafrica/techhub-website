import { Component, Suspense, type ErrorInfo, type ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import ScrollToTop from "./components/ScrollToTop";
import Loader from "./components/Loader";
import { isChunkLoadError, lazyWithRetry, triggerChunkRecoveryReload } from "./lib/lazyWithRetry";

/* ── Code-split every route with stale-chunk recovery ─────────── */
import Index from "./pages/Index"; // keep homepage eager (first paint)
const About      = lazyWithRetry(() => import("./pages/About"));
const Services   = lazyWithRetry(() => import("./pages/Services"));
const Portfolio  = lazyWithRetry(() => import("./pages/Portfolio"));
const Events     = lazyWithRetry(() => import("./pages/Events"));
const Careers    = lazyWithRetry(() => import("./pages/Careers"));
const CSR        = lazyWithRetry(() => import("./pages/CSR"));
const Media      = lazyWithRetry(() => import("./pages/Media"));
const Gallery    = lazyWithRetry(() => import("./pages/Gallery"));
const TheHub     = lazyWithRetry(() => import("./pages/TheHub"));
const Metaverse  = lazyWithRetry(() => import("./pages/Metaverse"));
const CMS        = lazyWithRetry(() => import("./pages/CMS"));
const NotFound   = lazyWithRetry(() => import("./pages/NotFound"));
const ServiceUnavailable = lazyWithRetry(() => import("./pages/ServiceUnavailable"));

class RouteErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: Error, _info: ErrorInfo) {
    if (isChunkLoadError(error)) {
      triggerChunkRecoveryReload();
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background px-6 text-foreground">
          <div className="max-w-md w-full rounded-3xl border border-foreground/10 bg-white p-8 text-center shadow-lg">
            <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-accent mb-3">
              Tech Hub Africa
            </p>
            <h1 className="font-display text-2xl font-extrabold mb-3">
              Page Updated
            </h1>
            <p className="text-sm text-foreground/70 mb-6 leading-relaxed">
              A newer version of the site was just published. Reload to view the latest page.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="px-6 py-2.5 rounded-full bg-accent text-accent-foreground text-xs font-bold uppercase tracking-[0.18em] hover:brightness-110 transition"
              >
                Reload Page
              </button>
              <a
                href="/"
                className="px-6 py-2.5 rounded-full border border-foreground/20 text-foreground text-xs font-bold uppercase tracking-[0.18em] hover:bg-primary/40 transition"
              >
                Go Home
              </a>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

/* Minimal page-transition shell while lazy chunk loads */
/* Cinematic page-transition shell while lazy chunk loads */
const PageShell = () => <Loader />;

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <ScrollToTop />
        <RouteErrorBoundary>
          <Suspense fallback={<PageShell />}>
            <Routes>
              <Route path="/"           element={<Index />} />
              <Route path="/about"      element={<About />} />
              <Route path="/services"   element={<Services />} />
              <Route path="/portfolio"  element={<Portfolio />} />
              <Route path="/events"     element={<Events />} />
              <Route path="/careers"    element={<Careers />} />
              <Route path="/c/career"   element={<Careers />} />
              <Route path="/internship" element={<Careers />} />
              <Route path="/mentorship" element={<Careers />} />
              <Route path="/csr"        element={<CSR />} />
              <Route path="/media"      element={<Media />} />
              <Route path="/gallery"    element={<Gallery />} />
              <Route path="/thehub"     element={<TheHub />} />
              <Route path="/metaverse" element={<Metaverse />} />
              <Route path="/cms"        element={<CMS />} />
              <Route path="/doreen-cms" element={<CMS />} />
              <Route path="/admin"      element={<CMS />} />
              <Route path="/503"        element={<ServiceUnavailable />} />
              <Route path="*"           element={<NotFound />} />
            </Routes>
          </Suspense>
        </RouteErrorBoundary>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
