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
  const headline = pt ? "Rob lança portfólio na ilha!" : "Rob unveils his portfolio!";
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
            <Portrait className="press-guest" color={creator.outfit.color} layers={[creator.outfit.body,creator.outfit.head]}/>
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
            <p>{pt ? "Quem passou pelo Centro hoje talvez tenha visto um pinguim preto de moletom roxo acompanhado do seu puffle preto. Ele é Rob, o editor de vídeos que acaba de transformar a ilha em seu portfólio." :
              "Anyone in Town today might have spotted a black penguin in a purple hoodie with his black puffle. That’s Rob, the video editor who just turned the island into his portfolio."}</p>
            <p>{pt ? "A estreia traz cortes das lives de anaxts9. Em “Sai amiga sai”, o aviso já está no título. Para descobrir se deu tempo de escapar, clique na pinguim de moletom roxo e abra o primeiro vídeo." :
              "The first collection features highlights from anaxts9’s streams. The title of “Sai amiga sai” already gives you a warning: get out of there! Click the penguin in the purple hoodie and play the first video to see if she made it."}</p>
          </div>
          <div>
            <button className="times-lead" onClick={()=>open("books")}><img className="press-scene" src="/media/ui/postcard-50.png" alt={pt ? "Abrir catálogo" : "Open catalog"}/></button>
            <p>{pt ? "Na Loja, o livro de Shorts reúne os cortes. Prefere uma visita guiada? Use “Voltar ao portfólio” para ver os destaques. E, se quiser falar com o editor, é só clicar no Rob!" :
              "The Shorts book in the Gift Shop has the full collection. For a guided tour, choose “Back to portfolio” to see the highlights. Want to talk to the editor? Just click on Rob!"}</p>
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
