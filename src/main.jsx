import { StrictMode, lazy, Suspense, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import "./index.css";
import App from "./App.jsx";

// Blog pages (and the markdown parser) load only when /blogs is visited
const BlogList = lazy(() => import("./pages/BlogList.jsx"));
const BlogPost = lazy(() => import("./pages/BlogPost.jsx"));
const CV = lazy(() => import("./pages/CV.jsx"));

const SCROLL_KEY = "rp:scroll";

// The browser's own scroll restoration cannot help here: sections mount and
// images load after first paint, so at restore time the document is still too
// short and the offset gets clamped to 0. Take it over manually instead.
if ("scrollRestoration" in window.history) {
  window.history.scrollRestoration = "manual";
}

const readOffset = (key) => {
  try {
    return Number(sessionStorage.getItem(key)) || 0;
  } catch {
    return 0;
  }
};

// Restore runs once at startup, outside React. StrictMode double-invokes
// effects in development, which would otherwise flip a "first render" flag on
// the discarded pass and send the second one to the top of the page.
const restoreScroll = () => {
  const target = readOffset(`${SCROLL_KEY}:${window.location.pathname}`);
  if (target <= 0) return;

  // Sections mount and images load after first paint, so keep nudging until the
  // document is tall enough to hold the offset. Bounded, and abandoned the
  // moment the reader scrolls for themselves.
  let frame = 0;
  const deadline = Date.now() + 3000;
  const stop = () => {
    cancelAnimationFrame(frame);
    window.removeEventListener("wheel", stop);
    window.removeEventListener("touchstart", stop);
    window.removeEventListener("keydown", stop);
  };
  const step = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (max >= target) {
      window.scrollTo(0, target);
      if (Math.abs(window.scrollY - target) <= 2) return stop();
    }
    if (Date.now() >= deadline) return stop();
    frame = requestAnimationFrame(step);
  };
  window.addEventListener("wheel", stop, { passive: true, once: true });
  window.addEventListener("touchstart", stop, { passive: true, once: true });
  window.addEventListener("keydown", stop, { once: true });
  frame = requestAnimationFrame(step);
};

// Top of page on a route change only. The ref starts at the mount path, so the
// initial render (and StrictMode's repeat of it) is a no-op.
const ScrollManager = () => {
  const { pathname } = useLocation();
  const lastPath = useRef(pathname);

  // Remember the offset per route, one write per painted frame.
  useEffect(() => {
    const key = `${SCROLL_KEY}:${pathname}`;
    let frame = 0;
    const save = () => {
      frame = 0;
      try {
        sessionStorage.setItem(key, String(Math.round(window.scrollY)));
      } catch {
        /* storage unavailable; restoring just will not happen */
      }
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(save);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pagehide", save);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pagehide", save);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [pathname]);

  useEffect(() => {
    if (lastPath.current === pathname) return;
    lastPath.current = pathname;
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
};

const RouteFallback = () => (
  <div className="min-h-screen bg-slate-950 flex items-center justify-center">
    <span className="font-mono text-xs tracking-widest uppercase text-slate-500">
      loading…
    </span>
  </div>
);

restoreScroll();

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <ScrollManager />
      <Suspense fallback={<RouteFallback />}>
        <Routes>
          <Route path="/" element={<App />} />
          <Route path="/cv" element={<CV />} />
          <Route path="/blogs" element={<BlogList />} />
          <Route path="/blogs/:slug" element={<BlogPost />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  </StrictMode>,
);
