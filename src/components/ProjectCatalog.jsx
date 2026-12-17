import { useLayoutEffect, useRef, useState } from "react";
import { BookOpen, ChevronLeft, ChevronRight } from "lucide-react";
import { linkLabel } from "../data/portfolio";
import { VideoCard } from "./RoomOverlays";
import "./ProjectCatalog.css";

export default function ProjectCatalog({works,lang,t,position,active,onPlay}) {
  const pt = lang === "pt";
  const title = pt ? "Mais projetos" : "More projects";
  const book = useRef(null);
  const toggle = useRef(null);
  const swipe = useRef(null);
  const [open,setOpen] = useState(true);
  const [size,setSize] = useState(4);
  const [index,setIndex] = useState(position.current);
  const page = Math.floor(index/size);
  const total = Math.ceil(works.length/size);
  const items = works.slice(page*size,(page+1)*size);
  const pageLabel = pt ? `Página ${page+1} de ${total}` : `Page ${page+1} of ${total}`;

  useLayoutEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      setSize(entry.contentRect.width < 670 ? 2 : 4);
    });
    observer.observe(book.current);
    return () => observer.disconnect();
  },[]);

  function turn(direction) {
    const next = page + direction;
    if (!open || next < 0 || next >= total) return;
    onPlay(null);
    position.current = next*size;
    setIndex(position.current);
  }
  function flipCover() {
    onPlay(null);
    setOpen(!open);
    requestAnimationFrame(()=>toggle.current?.focus({preventScroll:true}));
  }
  function onKey(e) {
    if (e.target.closest("video,iframe")) return;
    if (e.key === "ArrowRight") turn(1);
    if (e.key === "ArrowLeft") turn(-1);
    if (e.key === "Escape" && open) flipCover();
  }
  function onTouchEnd(e) {
    const start = swipe.current;
    swipe.current = null;
    if (!start) return;
    const dx = e.changedTouches[0].clientX-start.clientX;
    const dy = e.changedTouches[0].clientY-start.clientY;
    if (Math.abs(dx)>45 && Math.abs(dx)>Math.abs(dy)*1.5) turn(dx<0?1:-1);
  }

  return <section className="project-catalog" aria-label={title} ref={book} onKeyDown={onKey}>
    {!open ? <button className="catalog-open" ref={toggle} onClick={flipCover}>
      <BookOpen aria-hidden="true"/>{title}
    </button> : <>
      <div className="catalog-paper" aria-hidden="true" data-art={page%2}/>
      <header className="catalog-heading">
        <h2><img src="/media/ui/show-camera.svg" alt=""/>{title}</h2>
        <span aria-live="polite" aria-atomic="true">{pageLabel}</span>
      </header>
      <button className="catalog-close" ref={toggle} onClick={flipCover}
        aria-label={pt?"Fechar catálogo":"Close catalog"}/>
      <div className="catalog-items"
        onTouchStart={e=>{swipe.current = e.touches.length===1 && !e.target.closest("video") ? e.touches[0] : null;}}
        onTouchEnd={onTouchEnd}>
        {items.map((item,i)=><div className="catalog-entry" key={item.id} data-playing={active===item.id}>
          <VideoCard playerOnly item={item} lang={lang} t={t} active={active===item.id}
            onPlay={()=>{
              position.current = page*size+i;
              setIndex(position.current);
              onPlay(item.id);
            }}/>
          {item.link && <a className="catalog-tag" href={item.link} target="_blank" rel="noopener noreferrer"
            aria-label={item.title+" · "+linkLabel(item.link)}>{linkLabel(item.link)}</a>}
          <h3>{item.title}</h3>
          <a className="catalog-by" href={item.creatorProfile} target="_blank" rel="noopener noreferrer">
            <img src={item.creatorAvatar} alt=""/>@{item.creatorName}
          </a>
        </div>)}
      </div>
      <button className="catalog-turn prev" disabled={page===0} onClick={()=>turn(-1)}
        aria-label={pt?"Projetos anteriores":"Previous projects"}>
        <ChevronLeft/>{pt?"Anterior":"Previous"}
      </button>
      <button className="catalog-turn next" disabled={page+1===total} onClick={()=>turn(1)}
        aria-label={pt?"Próximos projetos":"Next projects"}>
        {pt?"Próxima":"Next"}<ChevronRight/>
      </button>
    </>}
  </section>;
}
