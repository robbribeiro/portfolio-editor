import { useState } from "react";
import "./IslandLoader.css";

const LOADERS = [
  "/media/ui/loading-2.webp",
  "/media/ui/loading-1.webp",
];

let nextLoader = 0;
let lastPick = { time: 0, src: LOADERS[0] };

function pickLoader() {
  const now = performance.now();
  // Reuse the same image if Suspense fallback hands off to GameStage within 2s.
  if (now - lastPick.time < 2000) return lastPick.src;
  const src = LOADERS[nextLoader % LOADERS.length];
  nextLoader += 1;
  lastPick = { time: now, src };
  return src;
}

export default function IslandLoader({ lang = "pt", label, overlay = false }) {
  const [src] = useState(pickLoader);
  const text = label ?? (lang === "pt" ? "Carregando Centro" : "Loading Town");

  const content = (
    <div className="cp-loader" role="status" aria-live="polite">
      <div className="cp-loader-inner">
        <img className="cp-loader-art" src={src} alt="" draggable="false" />
        <div className="cp-loader-bar" aria-hidden="true">
          <div className="cp-loader-fill" />
        </div>
        <p className="cp-loader-text">{text}</p>
      </div>
    </div>
  );

  if (overlay) return content;

  return (
    <div className="portfolio-root">
      <main className="portfolio-stage">
        <nav className="portfolio-links" aria-hidden="true" style={{ visibility: "hidden" }}>
          <button type="button" tabIndex={-1}>&nbsp;</button>
        </nav>
        <div className="cp-frame relative aspect-[19/12] w-full max-w-[1280px] overflow-hidden rounded-2xl bg-[#004e8c] select-none">
          {content}
        </div>
      </main>
    </div>
  );
}
