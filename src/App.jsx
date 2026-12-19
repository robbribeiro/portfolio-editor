import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import ModePicker from "./components/ModePicker";
import { CREATORS, I18N } from "./data/portfolio";
import { sfx } from "./utils/sfx";

const GuidedPortfolio = lazy(() => import("./components/GuidedPortfolio"));
const GameStage = lazy(() => import("./components/GameStage"));
const IslandReader = lazy(() => import("./components/IslandReader"));
const Newspaper = lazy(() => import("./components/Newspaper"));
const ClientsOverlay = lazy(() => import("./components/RoomOverlays").then(m => ({ default: m.ClientsOverlay })));
const ContactOverlay = lazy(() => import("./components/RoomOverlays").then(m => ({ default: m.ContactOverlay })));
const sections = ["#projetos", "#mais-projetos", "#clientes", "#contato"];

export default function App() {
  const [mode, setMode] = useState(() => sections.includes(location.hash) ? "guide" : "choose");
  const explore = mode === "island";
  const [playerLook, setPlayerLook] = useState({ colorId:"blue", items:[], background:9274, favorites:[] });
  const returnY = useRef(null);
  const reelPosition = useRef({ selected: null, videos: 0, shorts: 0 });
  const highlightState = useRef({ panel:"videos", outfit:null });
  useEffect(() => {
    function restore(event) {
      const next = event.state?.portfolioMode ?? "guide";
      if (next !== "island") sfx.clearCache();
      if (next === "choose") returnY.current = null;
      setOverlay(null);
      setMode(next);
    }
    window.addEventListener("popstate", restore);
    return () => window.removeEventListener("popstate", restore);
  }, []);
  function changeMode(free) {
    const next = free ? "island" : "guide";
    if (mode === "choose") {
      // Back takes the visitor to the two penguins. Keep existing section links intact.
      history.replaceState({ ...history.state, portfolioMode:"choose" }, "");
      history.pushState({ portfolioMode:next }, "");
    }
    if (free) {
      returnY.current = mode === "choose" ? 0 : window.scrollY;
      if (sfxEnabled) sfx.unlock();
    } else {
      // Release decoded soundtracks when returning to the video portfolio.
      sfx.clearCache();
    }
    setOverlay(null);
    setMode(next);
  }
  useLayoutEffect(() => {
    if (returnY.current === null) return;
    window.scrollTo({ top: explore ? 0 : returnY.current, behavior:"instant" });
    if (!explore) document.querySelector(".guide-switch")?.focus({ preventScroll:true });
  }, [explore]);
  const [roomState, setRoomState] = useState({ scene: "plaza", prev: null });
  const [windowState, setOverlay] = useState(null);
  const inNews = windowState === "news" || !!windowState?.fromNews;
  const overlay = windowState?.fromNews ? windowState.target : windowState;
  const closeOverlay = () => setOverlay(inNews ? "news" : null);
  const openSection = target => setOverlay(inNews && target ? { fromNews:true, target } : target);
  const [videoActive, setVideoActive] = useState(false);
  const [lang, setLang] = useState(() => {
    const b = (navigator.language || "pt").toLowerCase();
    return b.startsWith("pt") ? "pt" : "en";
  });
  const [sfxEnabled, setSfxEnabled] = useState(true);


  const t = I18N[lang] || I18N.pt;

  useEffect(() => {
    document.documentElement.lang = lang === "pt" ? "pt-BR" : "en";
    document.title = t.pageTitle;
  }, [lang, t.pageTitle]);

  const handleToggleSfx = () => {
    if (!sfxEnabled) sfx.unlock();
    setSfxEnabled(!sfxEnabled);
  };

  const handleChangeScene = useCallback((targetRoom, openOverlayAfter = null) => {
    setRoomState((cur) => ({ scene: targetRoom, prev: cur.scene }));
    setOverlay(openOverlayAfter);
  }, []);

  const creator = overlay?.creatorId && CREATORS.find(c => c.id === overlay.creatorId);
  if (mode === "choose") return <ModePicker lang={lang} setLang={setLang} onChoose={changeMode}/>;
  if (!explore) return (
    <Suspense fallback={<div className="island-loading">{lang==="pt" ? "Carregando portfólio…" : "Loading portfolio…"}</div>}>
      <GuidedPortfolio highlightState={highlightState} reelPosition={reelPosition} lang={lang} t={t} setLang={setLang} onExplore={() => changeMode(true)} />
    </Suspense>
  );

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
        videoActive={videoActive}
        lang={lang}
        onLangChange={setLang}
        sfxEnabled={sfxEnabled}
        onToggleSfx={handleToggleSfx}
        t={t}
      >
        {inNews && <Newspaper lang={lang} open={openSection} visible={overlay === "news"} />}
        {creator && <IslandReader type="creator" creator={creator} lang={lang} t={t}
          onVideoChange={setVideoActive} onClose={closeOverlay} />}
        {(overlay === "mail" || overlay === "books" || overlay === "rob") &&
          <IslandReader key={overlay} type={overlay} lang={lang} t={t}
            onVideoChange={setVideoActive} onClose={closeOverlay} />}
        {overlay === "clients" && <ClientsOverlay onProjects={() => openSection("books")} lang={lang} t={t} onClose={closeOverlay} />}
        {overlay === "contact" && (
          <ContactOverlay lang={lang} t={t} onClose={closeOverlay} />
        )}

      </GameStage>
    </div>
    </Suspense>
  );
}
