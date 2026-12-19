import { useLayoutEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { linkLabel } from "../data/portfolio";
import { VideoCard } from "./RoomOverlays";
import PageCorner from "./PageCorner";
import "./ProjectCatalog.css";

export default function ProjectCatalog({works,lang,t,position,active,onPlay,onDismiss}) {
  const pt = lang === "pt";
  const title = pt ? "Mais projetos" : "More projects";
  const book = useRef(null);
  const swipe = useRef(null);
  const names = { videos: pt ? "Vídeos" : "Videos", shorts: "Shorts" };
  const [selected,setSelected] = useState(position.current.selected);
  const [compact,setCompact] = useState(false);
  const [index,setIndex] = useState(position.current[selected] ?? 0);
  const entries = works.filter(work => work.type === selected);
  const size = selected === "videos" ? (compact ? 1 : 2) : (compact ? 2 : 4);
  const page = Math.floor(index/size);
  const total = Math.ceil(entries.length/size);
  const items = entries.slice(page*size,(page+1)*size);
  const pageLabel = pt ? `Página ${page+1} de ${total}` : `Page ${page+1} of ${total}`;

  useLayoutEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      setCompact(entry.contentRect.width < 670);
    });
    observer.observe(book.current);
    return () => observer.disconnect();
  },[]);

  function remember(next) {
    position.current[selected] = next;
    setIndex(next);
  }
  function turn(direction) {
    const next = page + direction;
    if (next < 0 || next >= total) return;
    onPlay(null);
    remember(next*size);
  }
  function choose(format) {
    onPlay(null);
    position.current.selected = format;
    setSelected(format);
    setIndex(position.current[format] ?? 0);
    requestAnimationFrame(()=>{
      const section = book.current;
      if (!section) return;
      section.querySelector(format ? ".catalog-close" : `[data-cover="${selected}"]`)?.focus({preventScroll:true});
      if (onDismiss) return;
      const box = section.getBoundingClientRect();
      if (box.top < 60 || box.bottom > window.innerHeight) {
        section.parentElement.scrollIntoView({block:box.height > window.innerHeight-120 ? "start" : "center",behavior:"instant"});
      }
    });
  }
  function onKey(e) {
    if (e.target.closest("video,iframe")) return;
    if (e.key === "ArrowRight") turn(1);
    if (e.key === "ArrowLeft") turn(-1);
    if (e.key === "Escape" && selected) {
      if (onDismiss) e.preventDefault();
      choose(null);
    }
  }
  function onTouchEnd(e) {
    const start = swipe.current;
    swipe.current = null;
    if (!start) return;
    const dx = e.changedTouches[0].clientX-start.clientX;
    const dy = e.changedTouches[0].clientY-start.clientY;
    if (Math.abs(dx)>45 && Math.abs(dx)>Math.abs(dy)*1.5) turn(dx<0?1:-1);
  }

  return <section className="project-catalog" data-format={selected} aria-label={title} ref={book} onKeyDown={onKey}>
    {!selected ? <div className="catalog-shelf">
      {Object.entries(names).map(([format,name]) =>
        <div key={format} className="catalog-book" data-book={format}>
          <button type="button" data-cover={format} aria-label={name} onClick={()=>choose(format)}>
            <span className="catalog-cover">
              <img src={`/media/ui/catalog-${format}.png`} alt="" width="600" height="813" loading="lazy" decoding="async"/>
              <svg viewBox="0 0 600 180" aria-hidden="true">
                <text x="290" y="143">{name.toUpperCase()}</text>
                <text x="290" y="135" fill="#ffe332">{name.toUpperCase()}</text>
              </svg>
              {onDismiss && <PageCorner sprite="folio-page_right"/>}
            </span>
          </button>
          {onDismiss && <span className="catalog-cover cover-controls">
            <button type="button" className="cover-close" onClick={onDismiss}
              aria-label={pt ? `Fechar catálogos e voltar à sala (${name})` : `Close catalogs and return to room (${name})`}>
              <PageCorner sprite="folio-close_right"/>
            </button>
          </span>}
        </div>
      )}
    </div> : <>
      <div className="catalog-paper" aria-hidden="true" data-art={page%2}/>
      <header className="catalog-heading">
        <h2><img src="/media/ui/camera-3158.png" alt=""/>{names[selected]}</h2>
        <span aria-live="polite" aria-atomic="true">{total ? pageLabel : title}</span>
      </header>
      <button className="catalog-close" onClick={onDismiss ?? (()=>choose(null))}
        aria-label={pt?"Fechar catálogo":"Close catalog"}>
        <PageCorner sprite="folio-close_right"/>
      </button>
      {!total ? <div className="catalog-empty">
        <img src="/media/ui/camera-3158.png" alt=""/>
        <div><p>{pt?"Em breve":"Coming soon"}</p>
          <button onClick={()=>choose(null)}>{pt?"Voltar aos catálogos":"Back to catalogs"}</button>
        </div>
      </div> : <>
      <div className="catalog-items"
        onTouchStart={e=>{swipe.current = e.touches.length===1 && !e.target.closest("video") ? e.touches[0] : null;}}
        onTouchEnd={onTouchEnd}>
        {items.map((item,i)=><div className="catalog-entry" key={item.id} data-playing={active===item.id}>
          <div className="catalog-video">
            <VideoCard playerOnly item={item} lang={lang} t={t} active={active===item.id}
              onPlay={()=>{
                remember(page*size+i);
                onPlay(item.id);
              }}/>
            {item.link && <a className="catalog-tag" href={item.link} target="_blank" rel="noopener noreferrer"
              aria-label={item.title+" · "+linkLabel(item.link)}>{linkLabel(item.link)}</a>}
          </div>
          <h3>{item.title}</h3>
          <a className="catalog-by" href={item.creatorProfile} target="_blank" rel="noopener noreferrer">
            <img src={item.creatorAvatar} alt=""/>@{item.creatorName}
          </a>
        </div>)}
      </div>
      {total > 1 && <><button className="catalog-turn prev" disabled={page===0} onClick={()=>turn(-1)}
        aria-label={pt?"Projetos anteriores":"Previous projects"}>
        <PageCorner sprite="folio-page_left"/>
        <ChevronLeft/>{pt?"Anterior":"Previous"}
      </button>
      <button className="catalog-turn next" disabled={page+1===total} onClick={()=>turn(1)}
        aria-label={pt?"Próximos projetos":"Next projects"}>
        {pt?"Próxima":"Next"}<ChevronRight/>
        <PageCorner sprite="folio-page_right"/>
      </button></>}
      </>}
    </>}
  </section>;
}
