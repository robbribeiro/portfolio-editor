import { useState } from "react";
import { ArrowUpRight, Play, Search } from "lucide-react";
import { Portrait } from "./DraggablePlayerCard";
import { PortfolioWindow, VideoCard } from "./RoomOverlays";
import "./HighlightInventory.css";

function Profile({ title, works, lang }) {
  const pt = lang === "pt";
  const links = [
    ["mais-projetos", "profile-stamps-icon", pt ? "Mais projetos" : "More projects"],
    ["clientes", "emotes-1", pt ? "Clientes" : "Clients"],
    ["contato", "profile-mail-icon", pt ? "Contato" : "Contact"],
  ];
  return <div className="highlight-profile">
    <div className="rob-photo" aria-hidden="true">
      <Portrait playerLook={{ colorId: "black", items: ["redHoodie", "headphones", "clapper"] }}/>
    </div>
    <span className="profile-member" aria-hidden="true"/>
    <h2>{title}</h2>
    <span className="profile-x" aria-hidden="true"/>
    <div className="profile-total">
      <img src="/media/ui/profile-card-coin.png" alt=""/>
      {lang === "pt" ? "Vídeos" : "Videos"}: {works.length}
    </div>
    <nav className="profile-links" aria-label={pt ? "Atalhos" : "Shortcuts"}>
      {links.map(([id, icon, label]) =>
        <a key={id} href={"#" + id}>
          <img src={"/media/ui/" + icon + ".png"} alt=""/>
          <span>{label}</span>
        </a>
      )}
    </nav>
  </div>;
}

function HighlightPlayer({ item, lang, t, onClose }) {
  return <PortfolioWindow type="highlight-player" title={item.title} lang={lang} onClose={onClose}>
    <header>
      <a href={item.creatorProfile} target="_blank" rel="noopener noreferrer">
        <img src={item.creatorAvatar} alt=""/>
        <span>@{item.creatorName} <ArrowUpRight aria-hidden="true"/></span>
      </a>
      <h3>{item.title}</h3>
    </header>
    <VideoCard item={item} t={t} lang={lang} active playerOnly startOnOpen/>
  </PortfolioWindow>;
}

export default function HighlightInventory({ works, lang, t, onOpen }) {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(null);
  const pt = lang === "pt";
  const title = pt ? "Destaques" : "Highlights";
  const search = pt ? "Buscar" : "Search";
  const filter = query.trim().toLowerCase();
  const items = works.filter(item =>
    (item.title + " @" + item.creatorName).toLowerCase().includes(filter)
  );

  return <>
    <div className="featured-work">
      <Profile title={title} works={works} lang={lang}/>
      <div className="highlight-inventory">
        <span className="inventory-tab" aria-hidden="true"/>
        <label className="inventory-search">
          <Search aria-hidden="true"/>
          <input type="search" aria-label={pt ? "Buscar nos destaques" : "Search highlights"}
            placeholder={search} value={query} onChange={e => setQuery(e.target.value)}/>
        </label>
        <div className="inventory-grid" role="group" aria-label={title}>
          {items.map(item =>
            <button className="inventory-video" key={item.id} aria-label={t.playLabel(item.title)}
              aria-haspopup="dialog" onClick={() => { onOpen(); setSelected(item); }}>
              <img loading="lazy" src={item.thumb} alt="" draggable="false"/>
              <span className="inventory-play" aria-hidden="true"><Play fill="currentColor"/></span>
              <span className="inventory-name" aria-hidden="true">{item.title}</span>
            </button>
          )}
          {Array.from({length: 12 - items.length}, (_, i) =>
            <span key={i} className="inventory-empty" aria-hidden="true"/>
          )}
        </div>
        <div className="inventory-rail" aria-hidden="true"/>
        <div className="inventory-sort" role="status">
          {filter ? <button onClick={() => setQuery("")}>
            {pt ? "Limpar busca" : "Clear search"}
          </button> : (pt ? "Todos os vídeos" : "All videos")}
        </div>
        {items.length === 0 && <p className="inventory-missing" role="status">
          {pt ? "Nenhum vídeo encontrado" : "No videos found"}
        </p>}
      </div>
    </div>
    {selected && <HighlightPlayer item={selected} lang={lang} t={t} onClose={() => setSelected(null)}/>}
  </>;
}
