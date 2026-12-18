import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { X, VolumeX, Play, ChevronLeft, ChevronRight, Mail, MessageCircle, ArrowUpRight, Copy } from "lucide-react";
import { ALL_WORKS, CONTACT, CREATORS, linkLabel, mediaSrc, ytEmbed, ytId } from "../data/portfolio";
import "./PortfolioWindows.css";
import { sfx } from "../utils/sfx";

export function DiscordIcon() {
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor"><path d={DISCORD_PATH}/></svg>;
}

const DISCORD_PATH =
  "M20.317 4.37a19.79 19.79 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.865-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.74 19.74 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.056 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.1 13.1 0 0 1-1.872-.892.077.077 0 0 1-.008-.128c.126-.094.252-.192.372-.291a.074.074 0 0 1 .078-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.009c.12.099.246.198.373.292a.077.077 0 0 1-.006.127 12.3 12.3 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.84 19.84 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z";

let ytApiPromise = null;
function loadYtApi() {
  if (window.YT && window.YT.Player) return Promise.resolve(window.YT);
  if (ytApiPromise) return ytApiPromise;
  ytApiPromise = new Promise((resolve, reject) => {
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (typeof prev === "function") prev();
      resolve(window.YT);
    };
    const s = document.createElement("script");
    s.src = "https://www.youtube.com/iframe_api";
    s.onerror = () => { ytApiPromise = null; s.remove(); reject(new Error("YouTube")); };
    document.head.appendChild(s);
  });
  return ytApiPromise;
}

function Window({ type, title, lang, onClose, onKeyDown, children }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog ref={ref} onKeyDown={onKeyDown} aria-label={title} className={"portfolio-window " + type}
      onCancel={onClose} onPointerMove={e => e.stopPropagation()}
      onClick={e => {
        e.stopPropagation();
        if (e.target === ref.current) onClose();
      }}>
      <section>
        <button className="folio-close" aria-label={lang === "pt" ? "Fechar" : "Close"} onClick={onClose}><X /></button>
        {children}
      </section>
    </dialog>
  );
}

export { Window as PortfolioWindow };

export function VideoCard({ item, active, onPlay, t, lang, playerOnly = false, startOnOpen = false }) {
  const video = useRef(null);
  const box = useRef(null);
  const player = useRef(null);
  const hovering = useRef(false);
  const [preview, setPreview] = useState(false);
  const [start, setStart] = useState(0);
  const [error, setError] = useState(false);
  const id = ytId(item.video);
  const src = mediaSrc(item.video);
  const pt = lang === "pt";

  // Keep a single MP4 element so the click resumes the exact preview frame.
  useEffect(() => {
    if (!active && video.current) {
      video.current.pause();
      video.current.muted = true;
      if (video.current.readyState) video.current.currentTime = 0;
    }
  }, [active]);

  // Hide paused controls on desktop until the pointer or keyboard returns.
  useEffect(() => {
    if (!active || id || !matchMedia("(hover:hover)").matches) return;
    const v = video.current;
    let timer;
    function reveal() {
      clearTimeout(timer);
      v.controls = true;
    }
    function schedule() {
      clearTimeout(timer);
      if (v.paused) timer = setTimeout(() => {
        if (v.paused && !v.seeking) v.controls = false;
      }, 1800);
    }
    const handlers = { play:reveal, pointermove:reveal, focus:reveal, pointerdown:reveal, pause:schedule, pointerleave:schedule };
    for (const [name,fn] of Object.entries(handlers)) v.addEventListener(name,fn);
    return () => {
      clearTimeout(timer);
      for (const [name,fn] of Object.entries(handlers)) v.removeEventListener(name,fn);
    };
  },[active,id]);

  useEffect(() => {
    if (!id || active) return;
    const host = box.current;
    let disposed = false;
    let mounting = false;
    let delay;
    let instance;
    async function mount() {
      if (!hovering.current || mounting || player.current) return;
      mounting = true;
      try {
        const YT = await loadYtApi();
        if (disposed || !hovering.current) return;
        const slot = document.createElement("div");
        host.replaceChildren(slot);
        instance = new YT.Player(slot, {
          videoId: id,
          playerVars: { mute:1, controls:0, loop:1, playlist:id, playsinline:1, disablekb:1, rel:0 },
          events: {
            onReady({target}) {
              if (disposed) return;
              player.current = target;
              target.mute();
              if (hovering.current) target.playVideo();
            },
            onStateChange({data, target}) {
              if (disposed || data !== YT.PlayerState.PLAYING) return;
              if (hovering.current) setPreview(true);
              else target.pauseVideo();
            },
            onError() { if (!disposed) setPreview(false); },
          },
        });
      } catch {
        // An unavailable preview should not prevent direct playback.
      } finally { if (!host.children.length) mounting = false; }
    }
    const enter = () => { delay = setTimeout(mount,200); };
    const button = host.parentElement;
    button.addEventListener("pointerenter",enter);
    return () => {
      disposed = true;
      clearTimeout(delay);
      button.removeEventListener("pointerenter",enter);
      instance?.destroy();
      player.current = null;
      host.replaceChildren();
    };
  },[active,id]);

  function enter(e) {
    if (active || e.pointerType === "touch" || !matchMedia("(hover:hover) and (prefers-reduced-motion:no-preference)").matches) return;
    hovering.current = true;
    if (id) {
      player.current?.playVideo();
    } else {
      const v = video.current;
      if (!v.src) v.src = src;
      v.muted = true;
      v.play().catch(() => {});
    }
  }
  function leave() {
    if (!hovering.current) return;
    hovering.current = false;
    setPreview(false);
    if (id) {
      player.current?.pauseVideo();
      player.current?.seekTo(0,true);
    } else {
      video.current.pause();
      video.current.currentTime = 0;
    }
  }
  function play() {
    hovering.current = false;
    setPreview(false);
    if (id) setStart(player.current?.getCurrentTime() || 0);
    else {
      const v = video.current;
      if (!v.src) v.src = src;
      v.muted = false;
      v.loop = false;
      v.play().catch(() => { if (v.error) setError(true); });
    }
    onPlay(item.id);
  }
  return (
    <article className="work">
      <div className="work-screen" style={{aspectRatio:item.ratio.replace(":","/")}}>
        {!id && <video ref={video} playsInline preload="none" loop={!active} controls={active}
          autoPlay={startOnOpen} src={startOnOpen ? src : undefined}
          onPlaying={() => { if (hovering.current) setPreview(true); }}
          onError={() => setError(true)} poster={item.thumb} />}
        {!active && <button aria-label={t.playLabel(item.title)} onPointerEnter={enter} onPointerLeave={leave} onClick={play}>
          {id && <span className="yt-preview" ref={box} />}
          {!preview && <><img src={item.thumb} alt="" /><i><Play fill="currentColor" /></i></>}
          {preview && <VolumeX className="silent" />}
        </button>}
        {active && id && <iframe src={ytEmbed(src,start)} title={item.title}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen />}
        {active && error && <a className="play-error" href={src} target="_blank" rel="noreferrer">
          {pt ? "Abrir vídeo em outra aba" : "Open video in new tab"} ↗</a>}
      </div>
      {!playerOnly && <>
        <h3>{item.title}</h3>
        <footer><span>@{item.creatorName}</span>
          {item.link && <a target="_blank" rel="noopener noreferrer" href={item.link}>{linkLabel(item.link)}</a>}
        </footer>
      </>}
    </article>
  );
}

function pageSize() {
  return innerWidth < 550 ? 1 : innerWidth < 800 ? 2 : 3;
}
export function ProjectsOverlay({ t, lang, onClose }) {
  const [size, setSize] = useState(pageSize);
  const [index, setIndex] = useState(0);
  const [active, setActive] = useState(null);
  const [filter, setFilter] = useState("todos");
  const pt = lang === "pt";
  const works = ALL_WORKS.filter(w => filter === "todos" || w.type === filter);
  const page = Math.floor(index / size);
  const pages = Math.ceil(works.length / size);
  useEffect(() => {
    if (active == null) return;
    sfx.setVideoActive(true);
    return () => sfx.setVideoActive(false);
  }, [active]);
  useEffect(() => {
    const resize = () => setSize(pageSize());
    window.addEventListener("resize",resize);
    return () => window.removeEventListener("resize",resize);
  },[]);
  function move(next) {
    setIndex(next * size);
    setActive(null);
  }
  function turnPage(event) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.target.closest("video, iframe")) return;
    const delta = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (!delta || page + delta < 0 || page + delta >= pages) return;
    event.preventDefault();
    if (event.target.closest(".work-grid")) event.currentTarget.querySelector(".folio-close").focus();
    move(page + delta);
  }
  return (
    <Window type="catalog" onKeyDown={turnPage} lang={lang} title={t.projectsTitle} onClose={onClose}>
      <header><strong>DANCE CLUB</strong><h2>{t.projectsTitle}</h2>
        <span>{works.length} {t.projectPlural}</span></header>
      {ALL_WORKS.some(w=>w.type==="videos") && <nav>
        {["todos","videos","shorts"].map((key,i)=><button key={key} aria-pressed={filter===key}
          onClick={()=>{ setFilter(key); move(0); }}>{[t.tabAll,t.tabVideos,t.tabShorts][i]}</button>)}
      </nav>}
      <div className="work-grid">
        {works.slice(page*size,(page+1)*size).map(item=>
          <VideoCard key={item.id} item={item} active={active===item.id} t={t} lang={lang}
            onPlay={id=>{setActive(id); setIndex(works.findIndex(w=>w.id===id));}} />)}
      </div>
      <div className="turn">
        <button disabled={!page} onClick={()=>move(page-1)} aria-label={pt?"Anterior":"Previous"}><ChevronLeft /></button>
        <div><span aria-live="polite">{page+1} / {pages}</span><p>{size===1 ? (pt?"Toque para assistir":"Tap to watch") : t.projectsSub}</p></div>
        <button disabled={page+1>=pages} onClick={()=>move(page+1)} aria-label={pt?"Próxima":"Next"}><ChevronRight /></button>
      </div>
    </Window>
  );
}
export function ClientsOverlay({ lang, t, onClose, onProjects }) {
  const pt = lang === "pt";
  return (
    <Window type="gazette" title={t.clientsTitle} lang={lang} onClose={onClose}>
      <header><div>CAFÉ &nbsp; ✦ &nbsp; ROB</div><h2>{pt?"Jornal do Café":"The Coffee Times"}</h2>
        <p>{t.clientsSub}</p></header>
      {CREATORS.map(c=>{
        const count = c.projects ?? c.videos.length;
        const quote = typeof c.comment==="string" ? c.comment : c.comment?.[lang] || c.comment?.pt;
        return <article key={c.id}>
          <aside>
            <img src={c.avatar} alt={c.name} />
            <h3>{c.name}</h3>
            {c.profile && <a href={c.profile} target="_blank" rel="noopener noreferrer">{t.viewChannel}</a>}
          </aside>
          <div>
            <strong>{pt?"Depoimento":"Testimonial"}</strong>
            <blockquote>“{quote}”</blockquote>
            <small>{c.name} · {t.viaDiscord}</small>
            <button onClick={onProjects}>{pt?"Ver":"View"} {count} {count===1?t.projectSingular:t.projectPlural} <ArrowUpRight size={17}/></button>
          </div>
        </article>;
      })}
    </Window>
  );
}

export function ContactOverlay({ lang, t, onClose }) {
  return (
    <Window type="postcard" title={t.contactTitle} lang={lang} onClose={onClose}>
      <img className="postman" src="/media/ui/folio-penguin.png" alt=""/>
      <ContactPanel lang={lang} t={t} />
    </Window>
  );
}

export function ContactPanel({ lang, t }) {
  const [status,setStatus] = useState("");
  const pt = lang === "pt";
  async function copyDiscord() {
    if (CONTACT.discordUrl) {
      window.open(CONTACT.discordUrl,"_blank","noopener,noreferrer");
      return;
    }
    try {
      await navigator.clipboard.writeText(CONTACT.discordUser);
      setStatus(t.discordCopied+CONTACT.discordUser);
    } catch {
      setStatus(t.discordMy+CONTACT.discordUser);
    }
  }
  return (
      <div className="letter">
        <strong>{pt?"Correio do ROB":"ROB’s Mail"}</strong>
        <h2>{t.contactTitle}</h2>
        <p>{t.contactSub}</p>
        <button onClick={copyDiscord}>
          <DiscordIcon/>
          Discord · {CONTACT.discordUser} {CONTACT.discordUrl?<ArrowUpRight/>:<Copy/>}
        </button>
        <a href={CONTACT.whatsappUrl} target="_blank" rel="noopener noreferrer"><MessageCircle/>WhatsApp<ArrowUpRight/></a>
        <a href={"mailto:"+CONTACT.email}><Mail/>{CONTACT.email}<ArrowUpRight/></a>
        <a href={CONTACT.xUrl} target="_blank" rel="noopener noreferrer">𝕏 &nbsp; {new URL(CONTACT.xUrl).pathname.slice(1)}<ArrowUpRight/></a>
        <div role="status">{status}</div>
      </div>
  );
}

export function MapOverlay({ scene, lang, t, onJump, onClose }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const modal = ref.current;
    modal.showModal();
    return () => modal.close();
  }, []);
  const rooms = ["plaza","cafe","dance-club","loja"];
  const label = id => id === "plaza" ? t.plazaName : t.buildings[id].sub;
  const jump = id => {
    if (scene !== id) onJump(id);
    onClose();
  };
  return (
    <dialog ref={ref} className="island-overlay" onCancel={onClose} aria-label={t.mapTitle}
      onClick={e => { e.stopPropagation(); onClose(); }}>
      <div className="island-map" onClick={e => e.stopPropagation()}>
        <button type="button" className="atlas-close" aria-label={lang === "pt" ? "Fechar" : "Close"} onClick={onClose}><X /></button>
        <h2>{t.mapTitle}</h2>
        {rooms.slice(1).map((id,i) => (
          <button type="button" className="island-building" key={id}
            title={t.buildings[id].sign+" · "+label(id)} style={{left:(25+i*8)+"%"}}
            onClick={() => jump(id)} />
        ))}
        <nav>
          {rooms.map(id => (
            <button key={id} type="button" aria-current={scene===id ? "location" : undefined}
              onClick={() => jump(id)}>{label(id)}</button>
          ))}
        </nav>
      </div>
    </dialog>
  );
}

