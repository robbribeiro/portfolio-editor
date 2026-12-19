import { useLayoutEffect, useRef, useState } from "react";
import { PaperDoll } from "./PaperDoll";
import PageCorner from "./PageCorner";
import { CREATORS } from "../data/portfolio";
import "./Newspaper.css";
import "./TimesCrop.css";

const creator = CREATORS.find(c => c.id === "anaxts9");

function Portrait({ className, color, layers }) {
  return <span aria-hidden="true" className={"press-photo " + className}>
    <PaperDoll color={color} layers={layers}/>
  </span>;
}

export default function Newspaper({ lang, open, visible }) {
  const pt = lang === "pt";
  const [story, setStory] = useState(false);
  const dialog = useRef(null);
  const returnFocus = useRef(null);
  const back = () => story ? setStory(false) : open(null);
  const headline = pt ? "Luz, câmera... pinguinando!" : "Lights, camera... waddle!";
  const index = [
    [pt ? "Reportagem" : "Cover story", () => setStory(true)],
    [pt ? "O editor" : "The editor", () => open("rob")],
    [pt ? "Projetos" : "Projects", () => open("books")],
    [pt ? "Cartas" : "Postcards", () => open("mail")],
    [pt ? "Contato" : "Contact", () => open("contact")],
  ];
  useLayoutEffect(() => {
    if (!visible) return;
    const node = dialog.current;
    node.showModal();
    returnFocus.current?.focus({preventScroll:true});
    return () => {
      returnFocus.current = node.contains(document.activeElement) ? document.activeElement : null;
      node.close();
    };
  }, [visible]);
  useLayoutEffect(() => {
    dialog.current.scrollTop = 0;
    dialog.current.querySelector("h2")?.focus({preventScroll:true});
  }, [story]);

  return <dialog ref={dialog} className="times" aria-label="Club Penguin Times" lang={lang}
    onPointerMove={e=>e.stopPropagation()} onCancel={e=>{e.preventDefault(); back();}}
    onClick={e=>{e.stopPropagation(); if(e.target===dialog.current) back();}}
    onKeyDown={e=>{
      e.stopPropagation();
      if (e.key==="ArrowRight" || e.key==="ArrowLeft") setStory(e.key==="ArrowRight");
    }}>
    <div className="times-sheet">
      <header>
        <h1 className="sr-only">Club Penguin Times</h1>
        <b>{pt ? "Edição nº 1" : "Issue #1"}</b>
        <button className="times-close" aria-label={pt ? "Fechar jornal" : "Close newspaper"} onClick={() => open(null)}>
          <PageCorner sprite="folio-close_right"/>
        </button>
      </header>
      <div className="times-line">
        <span>{pt ? "Jornal gratuito da ilha • Especial de lançamento" : "Free island newspaper • Launch special"}</span>
        <time dateTime="2026-12-18">{pt ? "18 de dezembro de 2026" : "December 18, 2026"}</time>
      </div>
      {!story ? <>
        <div className="times-teasers">
          <button onClick={()=>open("rob")}>
            <span>{pt ? "Quem é o editor da ilha?" : "Who’s the island’s editor?"}</span>
            <Portrait className="press-rob" color="#333333" layers={[6044, 4958, 1066, 752]}/>
          </button>
          <button onClick={()=>open("books")}>
            <img src="/media/ui/camera-3158.png" alt=""/>
            <span>{pt ? "Da live para os Shorts" : "From live to Shorts"}</span>
          </button>
          <button onClick={()=>open({creatorId:creator.id})}>
            <Portrait className="press-guest" color={creator.outfit.color}
              layers={["feet","body","neck","face","head","hand"].map(slot=>creator.outfit[slot]).filter(Boolean)}/>
            <span>{pt ? "Em foco" : "In focus"}<br/>anaxts9</span>
            <small>{creator.videos.length} Shorts</small>
          </button>
        </div>
        <div className="times-cover">
          <nav aria-label={pt ? "Índice" : "Contents"}>
            <strong>{pt ? "Índice" : "Inside"}</strong>
            {index.map(([label, action])=><button key={label} onClick={action}>{label}</button>)}
          </nav>
          <button className="times-lead" onClick={()=>setStory(true)}>
            <img className="press-scene" src="/media/ui/postcard-50.png" alt=""/>
            <span>{headline}</span>
          </button>
        </div>
      </> : <article>
        <h2 tabIndex={-1}>{headline}</h2>
        <div className="times-story">
          <div>
            <p>{pt ? "Tem shorts novos na Loja! Nossa equipe correu até lá para experimentar um par. Só havia um probleminha... Como é que se veste um vídeo?" :
              "New shorts at the Gift Shop! Our reporters waddled over to try on a pair. There was just one little problem... How do you wear a video?"}</p>
            <p>{pt ? "Quem desvendou o mistério foi Rob. O editor de vídeos acaba de lançar seu portfólio na ilha! Para a estreia, ele reuniu nove momentos das lives de anaxts9 no catálogo de Shorts." :
              "Rob solved the mystery. The video editor just launched his portfolio on the island! For opening day, he packed the Shorts catalog with nine highlights from anaxts9’s streams."}</p>
          </div>
          <div>
            <button className="times-lead" onClick={()=>open("books")}><img className="press-scene" src="/media/ui/postcard-50.png" alt={pt ? "Abrir catálogo" : "Open catalog"}/></button>
            <p>{pt ? "Clique na foto e procure “Sai amiga sai”. Será que deu tempo de fugir? Nosso repórter ainda está debaixo da mesa." :
              "Click the photo and look for “Sai amiga sai”. Did she get away in time? Our reporter is still hiding under the desk."}</p>
          </div>
        </div>
      </article>}
      <footer><span className="times-edge" aria-hidden="true"/><button onClick={()=>setStory(!story)}>
        {story ? (pt ? "← Voltar à capa" : "← Front page") : (pt ? "Leia a matéria →" : "Read the story →")}
        <PageCorner sprite="folio-page_right"/>
      </button></footer>
    </div>
  </dialog>;
}
