import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ArrowDown, ChevronLeft, ChevronRight, Gamepad2, Globe, Play } from "lucide-react";
import { ALL_WORKS, CREATORS, FEATURED_ID } from "../data/portfolio";
import { VideoCard, ContactPanel } from "./RoomOverlays";
import "./GuidedPortfolio.css";

import SnowHero from "./SnowHero";

const featured = ALL_WORKS.find(item => item.id === FEATURED_ID) ?? ALL_WORKS[0];
const remaining = ALL_WORKS.filter(item => item !== featured);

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

function Reel({lang,t,reelPosition}) {
  const feature = useRef(null);
  const track = useRef(null);
  const [active,setActive] = useState(null);
  const [edges,setEdges] = useState({start:true,end:false});
  const pt = lang === "pt";
  useLayoutEffect(() => {
    const row = track.current;
    row.scrollLeft = reelPosition.current;
    function sync(){
      setEdges({start:row.scrollLeft < 2, end:row.scrollLeft + row.clientWidth >= row.scrollWidth-2});
    }
    const size = new ResizeObserver(sync);
    size.observe(row);
    row.addEventListener("scroll",sync);
    return () => { reelPosition.current = row.scrollLeft; size.disconnect(); row.removeEventListener("scroll",sync); };
  },[reelPosition]);
  useEffect(() => {
    if (!active) return;
    const current = active === featured.id ? feature.current : track.current.children[remaining.findIndex(w=>w.id===active)];
    const observer = new IntersectionObserver(([entry])=>{
      if (!entry.isIntersecting) setActive(null);
    });
    observer.observe(current);
    return () => observer.disconnect();
  },[active]);
  function shift(direction) {
    const row = track.current;
    if (row.children.length < 2) return;
    const pitch = row.children[1].offsetLeft - row.children[0].offsetLeft;
    const step = Math.max(1, Math.floor((row.clientWidth+1)/pitch));
    row.scrollBy({left:direction*pitch*step,behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth"});
  }
  return <section className="guide-projects guide-inner" id="projetos">
    <Forts lang={lang}/>
    {featured && <div className="featured-work">
      <div className="feature-title">
        <span>{pt ? "Projeto em destaque" : "Featured project"}</span>
        <h2>{featured.title}</h2>
        <p><img src={featured.creatorAvatar} alt="" />@{featured.creatorName}</p>
      </div>
      <div ref={feature}>
        <VideoCard item={featured} lang={lang} t={t} active={active===featured.id} onPlay={setActive}/>
      </div>
    </div>}
    <div className="reel-heading" hidden={!remaining.length}>
      <h2>{pt ? "Mais projetos" : "More projects"}</h2>
      <span>{remaining.length} {pt ? "vídeos" : "videos"}</span>
      {remaining.length > 1 && <div>
        <button disabled={edges.start} onClick={()=>shift(-1)} aria-label={pt?"Projetos anteriores":"Previous projects"}><ChevronLeft /></button>
        <button disabled={edges.end} onClick={()=>shift(1)} aria-label={pt?"Próximos projetos":"Next projects"}><ChevronRight /></button>
      </div>}
    </div>
    <div className="reel-track" ref={track}>
      {remaining.map(item=><VideoCard item={item} key={item.id} t={t} lang={lang} active={active===item.id} onPlay={setActive}/>)}
    </div>
    <a className="guide-next" href="#clientes">{pt ? "O que dizem os clientes" : "What clients say"} <ArrowDown /></a>
  </section>;
}

export default function GuidedPortfolio({lang,t,setLang,onExplore,reelPosition}) {
  const pt = lang === "pt";
  const explore = pt ? "Explorar a ilha" : "Explore the island";
  return <main className="guide" id="inicio">

    <header className="guide-top">
      <div className="guide-inner">
        <a aria-label={pt?"Início":"Home"} className="guide-logo" href="#inicio"><Play fill="currentColor" /><span>ROB</span></a>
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
    <Reel reelPosition={reelPosition} t={t} lang={lang}/>
    <section className="guide-clients" id="clientes">
      <div className="guide-inner">
        <h2>{pt?"Quem já editou comigo":"Clients I’ve worked with"}</h2>
        {CREATORS.map(c=><article key={c.id}>
          <a href={c.profile} target="_blank" rel="noopener noreferrer">
            <img src={c.avatar} alt=""/><strong>{c.handle}</strong><span>{t.viewChannel}</span>
          </a>
          <blockquote>“{typeof c.comment==="string"?c.comment:c.comment[lang]}”<cite>{c.name} · {t.viaDiscord}</cite></blockquote>
        </article>)}
        <a className="guide-next" href="#contato">{pt?"Vamos conversar?":"Let’s talk"} <ArrowDown/></a>
      </div>
    </section>
    <section className="guide-contact guide-inner" id="contato">
      <div className="postcard"><article><img className="postman" src="/media/ui/folio-penguin.png" alt=""/><ContactPanel lang={lang} t={t}/></article></div>
    </section>
    <footer className="guide-footer">
      <div className="guide-inner">
        <div><h2>{pt?"Modo livre":"Free roam"}</h2><p>{pt?"Ande pela ilha, personalize seu pinguim e descubra as salas do portfólio.":"Walk around the island, dress up your penguin and discover the portfolio rooms."}</p></div>
        <button className="guide-switch" onClick={onExplore}><Gamepad2/>{explore}</button>
      </div>
    </footer>
  </main>;
}
