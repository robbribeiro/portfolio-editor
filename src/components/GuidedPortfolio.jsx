import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Gamepad2, Globe } from "lucide-react";
import { ALL_WORKS, CREATORS, FEATURED_ID } from "../data/portfolio";
import { ContactPanel } from "./RoomOverlays";
import "./GuidedPortfolio.css";

import HighlightInventory from "./HighlightInventory";
import ClientMail from "./ClientMail";
import ProjectCatalog from "./ProjectCatalog";
import SnowHero from "./SnowHero";

const featured = ALL_WORKS.find(item => item.id === FEATURED_ID) ?? ALL_WORKS[0];
const remaining = ALL_WORKS.filter(item => item !== featured);

const highlights = [featured, ...remaining].filter(Boolean).slice(0,4);

function Forts({lang}) {
  const [now,setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 10000);
    return () => clearInterval(timer);
  },[]);
  const locale = lang === "pt" ? "pt-BR" : "en-GB";
  return <div className="forts-scene" aria-hidden="true">
    <span>{lang === "pt" ? "HORA LOCAL" : "LOCAL TIME"}</span>
    <strong>{now.toLocaleTimeString(locale,{hour:"2-digit",minute:"2-digit",hour12:false})}</strong>
    <small>{now.toLocaleDateString(locale,{weekday:"short"})}</small>
  </div>;
}

function Reel({lang,t,reelPosition,highlightState}) {
  const track = useRef(null);
  const [active,setActive] = useState(null);
  useEffect(() => {
    if (!active) return;
    const observer = new IntersectionObserver(([entry])=>{
      if (!entry.isIntersecting) setActive(null);
    });
    observer.observe(track.current);
    return () => observer.disconnect();
  },[active]);
  return <section className="guide-projects guide-inner" id="projetos">
    <div className="forest-crossing" aria-hidden="true"/>
    <Forts lang={lang}/>
    {featured && <div className="show-frame">
      <HighlightInventory session={highlightState} works={highlights} lang={lang} t={t} onOpen={()=>setActive(null)}/>
    </div>}
    <div className="more-work">
      <div className="town-square" aria-hidden="true"/>
      <div className="catalog-wrap" id="mais-projetos" ref={track}>
        <ProjectCatalog works={ALL_WORKS} lang={lang} t={t} position={reelPosition} active={active} onPlay={setActive}/>
      </div>
    </div>
  </section>;
}

export default function GuidedPortfolio({lang,t,setLang,onExplore,reelPosition,highlightState}) {
  const pt = lang === "pt";
  const explore = pt ? "Explorar a ilha" : "Explore the island";
  useLayoutEffect(() => {
    const hash = window.location.hash;
    if (["#projetos","#mais-projetos","#clientes","#contato"].includes(hash) && window.scrollY === 0) {
      document.getElementById(hash.slice(1))?.scrollIntoView({behavior:"instant"});
    }
  },[]);
  return <main className="guide" id="inicio">

    <header className="guide-top">
      <div className="guide-inner">
        <nav aria-label={pt?"Portfólio":"Portfolio"}>
          <a href="#projetos">{t.projectsTitle}</a>
          <a href="#clientes">{t.clientsTitle}</a>
          <a href="#contato">{t.buildings.loja.sub}</a>
        </nav>
        <button className="guide-lang" onClick={()=>setLang(pt?"en":"pt")} aria-label={pt?"Switch to English":"Mudar para português"}><Globe/>{lang.toUpperCase()}</button>
        <button className="guide-switch" aria-label={explore} title={explore} onClick={onExplore}><img src="/media/ui/map-button.png" alt=""/></button>
      </div>
    </header>
    <SnowHero lang={lang}/>
    <Reel reelPosition={reelPosition} highlightState={highlightState} t={t} lang={lang}/>
    <section className="guide-clients" aria-labelledby="clients-title">
      <div className="cove-scenery" aria-hidden="true">
        <div className="cove-trail"/>
        <div className="cove-shore"/>
      </div>
      <div className="cove-shore-rocks" aria-hidden="true"/>
      <div className="cove-bank-tree" aria-hidden="true"/>
      <div className="client-panel">
        <ClientMail creators={CREATORS} lang={lang} t={t}/>
      </div>
    </section>
    <section className="guide-contact" id="contato">
      <div className="berg-scenery" aria-hidden="true">
        <div className="berg-island"/>
      </div>
      <div className="guide-inner">
        <div className="postcard"><article><img className="postman" src="/media/ui/folio-penguin.png" alt="" loading="lazy" decoding="async"/><ContactPanel lang={lang} t={t}/></article></div>
      </div>
    </section>
    <footer className="guide-footer">
      <div className="guide-inner">
        <div><h2>{pt?"Modo livre":"Free roam"}</h2><p>{pt?"Ande pela ilha, personalize seu pinguim e descubra as salas do portfólio.":"Walk around the island, dress up your penguin and discover the portfolio rooms."}</p></div>
        <button className="guide-switch" onClick={onExplore}><Gamepad2/>{explore}</button>
      </div>
    </footer>
  </main>;
}
