import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import GuidedPortfolio from "./components/GuidedPortfolio";
import {
  ProjectsOverlay,
  ClientsOverlay,
  ContactOverlay,
  MapOverlay,
} from "./components/RoomOverlays";
import { I18N } from "./data/portfolio";
import { sfx } from "./utils/sfx";

const GameStage = lazy(() => import("./components/GameStage"));

export default function App() {
  const [explore, setExplore] = useState(false);
  const [playerLook, setPlayerLook] = useState({ colorId:"blue", items:["headphones"] });
  const returnY = useRef(null);
  const reelPosition = useRef(0);
  function changeMode(free) {
    if (free) returnY.current = window.scrollY;
    setOverlay(null);
    setExplore(free);
  }
  useLayoutEffect(() => {
    if (returnY.current === null) return;
    window.scrollTo({ top: explore ? 0 : returnY.current, behavior:"instant" });
    if (!explore) document.querySelector(".guide-switch")?.focus({ preventScroll:true });
  }, [explore]);
  const [roomState, setRoomState] = useState({ scene: "plaza", prev: null });
  const [overlay, setOverlay] = useState(null); // null | projects | clients | contact | map
  const [lang, setLang] = useState(() => {
    const b = (navigator.language || "pt").toLowerCase();
    return b.startsWith("pt") ? "pt" : "en";
  });
  const [sfxEnabled, setSfxEnabled] = useState(false);


  const t = I18N[lang] || I18N.pt;

  useEffect(() => {
    document.documentElement.lang = lang === "pt" ? "pt-BR" : "en";
    document.title = t.pageTitle;
  }, [lang, t.pageTitle]);

  const handleToggleSfx = () => {
    const next = !sfxEnabled;
    setSfxEnabled(next);
    sfx.setEnabled(next);
  };

  const handleChangeScene = useCallback((targetRoom, openOverlayAfter = null) => {
    setRoomState((cur) => ({ scene: targetRoom, prev: cur.scene }));
    setOverlay(openOverlayAfter);
  }, []);

  if (!explore) return <GuidedPortfolio reelPosition={reelPosition} lang={lang} t={t} setLang={setLang} onExplore={() => changeMode(true)} />;

  return (
    <Suspense fallback={<div className="island-loading">{lang==="pt" ? "Carregando a ilha…" : "Loading island…"}</div>}>
    <div className="portfolio-root">
      <GameStage
        playerLook={playerLook}
        setPlayerLook={setPlayerLook}
        onReturn={() => changeMode(false)}
        scene={roomState.scene}
        prevScene={roomState.prev}
        onChangeScene={handleChangeScene}
        onOpenOverlay={setOverlay}
        hasOverlay={!!overlay}
        lang={lang}
        onLangChange={setLang}
        sfxEnabled={sfxEnabled}
        onToggleSfx={handleToggleSfx}
        t={t}
      >
        {overlay === "projects" && <ProjectsOverlay lang={lang} t={t} onClose={() => setOverlay(null)} />}
        {overlay === "clients" && <ClientsOverlay onProjects={() => handleChangeScene("dance-club", "projects")} lang={lang} t={t} onClose={() => setOverlay(null)} />}
        {overlay === "contact" && (
          <ContactOverlay lang={lang} t={t} onClose={() => setOverlay(null)} />
        )}
        {overlay === "map" && (
          <MapOverlay lang={lang}
            scene={roomState.scene}
            t={t}
            onJump={(r) => handleChangeScene(r)}
            onClose={() => setOverlay(null)}
          />
        )}

      </GameStage>
    </div>
    </Suspense>
  );
}
