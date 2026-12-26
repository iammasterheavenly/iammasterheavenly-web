import Navbar from "./components/Navbar.jsx";
import Footer from "./components/Footer.jsx";
import ScriptureBackdrop from "./components/ScriptureBackdrop.jsx";
import WordOfTheDay from "./components/WordOfTheDay.jsx";
import Home from "./pages/Home.jsx";
import CvPage from "./pages/CvPage.jsx";
import BacfCaseStudy from "./pages/BacfCaseStudy.jsx";
import EafricaCaseStudy from "./pages/EafricaCaseStudy.jsx";
import FxAssistCaseStudy from "./pages/FxAssistCaseStudy.jsx";
import FounderPage from "./pages/FounderPage.jsx";
import StartProject from "./pages/StartProject.jsx";
import VerifyPrep from "./pages/VerifyPrep.jsx";
import ShowcasePage from "./pages/ShowcasePage.jsx";
import PrivacyPage from "./pages/PrivacyPage.jsx";
import ServicePage from "./pages/ServicePage.jsx";
import { SERVICES } from "./content/services.js";
import { lazy, Suspense, useEffect } from "react";
import { installLinkTracking, trackPageView } from "./lib/analytics.js";
import { applyPageSeo } from "./lib/seo.js";
import { installSounds } from "./lib/sound.js";
import { captureReferral } from "./lib/referral.js";

// Loaded only when /founder-portal is opened, so visitors never download the portal code.
const FounderPortal = lazy(() => import("./pages/FounderPortal.jsx"));

// `path` is passed in when pages are pre-rendered to HTML at build time (scripts/prerender.mjs);
// in the browser it comes from the address bar.
export default function App({ path: ssrPath } = {}) {
  const isBrowser = typeof window !== "undefined";
  const path = (ssrPath ?? (isBrowser ? window.location.pathname : "/")).replace(/\/+$/, "");
  const isPortal = path === "/founder-portal";

  // Anonymous page-view count (skipped for the private founder portal).
  useEffect(() => {
    if (isPortal) return;
    trackPageView(path || "/");
    applyPageSeo(path || "/");
    captureReferral();
    return installLinkTracking();
  }, [isPortal, path]);

  // Soft click sounds on buttons and features (muted from the menu or footer).
  useEffect(() => (isPortal ? undefined : installSounds()), [isPortal]);

  // Private, mobile-first founder portal: full-screen, without the public site chrome.
  if (isPortal) {
    return (
      <Suspense fallback={<div className="grid min-h-screen place-items-center bg-ink text-zinc-400">Loading…</div>}>
        <FounderPortal />
      </Suspense>
    );
  }

  // Visit /?wallpaper to see the scripture collage on its own at full strength
  // (handy for screenshots or using it as a desktop wallpaper).
  if (isBrowser && new URLSearchParams(window.location.search).has("wallpaper")) {
    return <ScriptureBackdrop full />;
  }

  // Simple path routing (Cloudflare Pages serves index.html for every path via public/_redirects).
  const isCv = path === "/cv";
  const isBacf = path === "/work/bacf";
  const isEafrica = path === "/work/eafrica-crm";
  const isFx = path === "/work/fx-assistant";
  const isStart = path === "/start-project";
  const isShowcase = path === "/showcase";
  const isPrivacy = path === "/privacy";
  const isVerify = path === "/verify-prep";
  const isService = Boolean(SERVICES[path]);
  const isFounder = path === "/founder" || path.startsWith("/founder/vlog/");
  const vlogSlug = path.startsWith("/founder/vlog/") ? decodeURIComponent(path.slice("/founder/vlog/".length)) : null;

  return (
    // `isolate` keeps the -z-10 backdrop inside this stacking context, behind the content.
    // The backdrop is fixed behind the page and drifts slowly as you scroll.
    <div className="relative isolate flex min-h-screen flex-col">
      {/* Site chrome is hidden when printing so the CV prints as a clean A4 page. */}
      {/* The decorative scripture board is left out of the pre-rendered HTML (it is ~190 KB of verse text
          that would swamp each page's real content for search engines); the browser draws it on load. */}
      {!ssrPath && <div className="print:hidden"><ScriptureBackdrop /></div>}
      <div className="print:hidden"><WordOfTheDay /></div>
      <div className="sticky top-0 z-50 print:hidden"><Navbar /></div>
      <main className="flex-1">
        {isService ? <ServicePage path={path} /> : isShowcase ? <ShowcasePage /> : isPrivacy ? <PrivacyPage /> : isVerify ? <VerifyPrep /> : isStart ? <StartProject /> : isCv ? <CvPage /> : isBacf ? <BacfCaseStudy /> : isEafrica ? <EafricaCaseStudy /> : isFx ? <FxAssistCaseStudy /> : isFounder ? <FounderPage slug={vlogSlug} /> : <Home />}
      </main>
      <div className="print:hidden"><Footer /></div>
    </div>
  );
}
