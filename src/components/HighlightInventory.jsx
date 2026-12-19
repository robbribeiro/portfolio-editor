import { useEffect, useState } from "react";
import { ArrowUpRight, Play, Search } from "lucide-react";
import wardrobe from "../data/wardrobe.json";
import { PaperDoll } from "./PaperDoll";
import { ContactPanel, PortfolioWindow, VideoCard } from "./RoomOverlays";
import { CONTACT } from "../data/portfolio";
import "./HighlightInventory.css";

function Profile({ title, works, subtitle, lang, outfit, panel, reset, onClose, children }) {
  const pt = lang === "pt";
  const links = [
    ["mais-projetos", "profile-stamps-icon", pt ? "Mais projetos" : "More projects"],
    ["clientes", "emotes-1", pt ? "Clientes" : "Clients"],
    ["contato", "profile-mail-icon", pt ? "Contato" : "Contact"],
  ];
  return <div className="highlight-profile">
    <div className="rob-photo" aria-hidden="true"
      style={outfit.background ? {backgroundImage:`url(/media/ui/photo-${outfit.background}.png)`} : undefined}>
      <PaperDoll color={outfit.color} layers={layerOrder.map(slot=>outfit[slot]).filter(Boolean)}/>
    </div>
    <span className="profile-member" aria-hidden="true"/>
    <h2>{title}</h2>
    {onClose ? <button className="profile-x" aria-label={pt ? "Fechar" : "Close"} onClick={onClose}/>
      : <span className="profile-x" aria-hidden="true"/>}
    {panel==="wardrobe" ? <button className="profile-total wardrobe-reset" onClick={reset}>
      {pt ? "Restaurar visual" : "Reset outfit"}
    </button> : <div className="profile-total">
      <img src="/media/ui/profile-card-coin.png" alt=""/>
      {subtitle ?? `${pt ? "Vídeos" : "Videos"}: ${works.length}`}
    </div>}
    <nav className="profile-links" aria-label={pt ? "Atalhos" : "Shortcuts"}>
      {children ?? links.map(([id, icon, label]) =>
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

const defaultOutfit = { color:"#333333", feet:6044, body:4958, head:1066, hand:752, background:9236 };
const layerOrder = ["feet","body","neck","head","face","hand"];
const categories = {
  items: {pt:"Roupas", en:"Clothes", options:wardrobe.items.map(([id,slot,pt,en])=>({id,slot,value:id,pt,en}))},
  hair: {pt:"Cabelos", en:"Hair", options:wardrobe.hair.map(([id,pt,en])=>({id,slot:"head",value:id,pt,en}))},
  backgrounds: {pt:"Fundos", en:"Backgrounds", options:wardrobe.backgrounds.map(([id,pt,en])=>({id,slot:"background",value:id,pt,en}))},
  colors: {pt:"Cores", en:"Colors", options:wardrobe.colors.map(([id,value,pt,en])=>({id,slot:"color",value,pt,en}))},
};
const compactQuery = "(max-width:650px) and (orientation:portrait)";
const normalize = text => text.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();

function Inventory({ dressing, lang, works, t, outfit, onChange, onSelect, creatorName }) {
  const pt = lang === "pt";
  const [query,setQuery] = useState("");
  const [category,setCategory] = useState("items");
  const [first,setFirst] = useState(0);
  const [compact,setCompact] = useState(()=>matchMedia(compactQuery).matches);
  useEffect(()=>{
    const media = matchMedia(compactQuery);
    const resize = ()=>setCompact(media.matches);
    media.addEventListener("change",resize);
    return ()=>media.removeEventListener("change",resize);
  },[]);
  const filter = normalize(query.trim());
  const list = (dressing ? categories[category].options : works).filter(item =>
    normalize(dressing ? item[lang] : item.title+" @"+item.creatorName).includes(filter)
  );
  const size = compact ? 6 : 12;
  const page = Math.floor(first/size);
  const pages = Math.ceil(list.length/size);
  const visible = list.slice(page*size,(page+1)*size);
  const label = dressing ? categories[category][lang] : creatorName ?? (pt ? "Destaques" : "Highlights");
  function search(text) {
    setFirst(0);
    setQuery(text);
  }
  function equip({slot,value}) {
    const remove = slot !== "color" && outfit[slot] === value;
    onChange({...outfit,[slot]:remove ? null : value});
  }
  return <>
    <label className="inventory-search">
      <Search aria-hidden="true"/>
      <input type="search" aria-label={(pt ? "Buscar em " : "Search ")+label}
        placeholder={pt ? "Buscar" : "Search"} value={query} onChange={e=>search(e.target.value)}/>
    </label>
    <div className="inventory-grid" role="group" aria-label={label}>
      {visible.map(item => dressing ?
        <button className="inventory-piece" key={item.id} aria-label={item[lang]}
          aria-pressed={outfit[item.slot]===item.value} onClick={()=>equip(item)}>
          <img src={"/media/ui/wardrobe-"+item.id+".png"} alt="" draggable="false" loading="lazy" decoding="async"/>
          <span className="inventory-name" aria-hidden="true">{item[lang]}</span>
        </button> :
        <button className="inventory-video" key={item.id} aria-label={t.playLabel(item.title)}
          aria-haspopup="dialog" onClick={()=>onSelect(item)}>
          <img loading="lazy" src={item.thumb} alt="" draggable="false"/>
          <span className="inventory-play" aria-hidden="true"><Play fill="currentColor"/></span>
          <span className="inventory-name" aria-hidden="true">{item.title}</span>
        </button>
      )}
      {Array.from({length:size-visible.length},(_,i)=>
        <span key={i} className="inventory-empty" aria-hidden="true"/>
      )}
    </div>
    <div className="inventory-rail">
      <button disabled={!page} onClick={()=>setFirst((page-1)*size)}
        aria-label={pt ? "Página anterior" : "Previous page"}/>
      <button disabled={page+1>=pages} onClick={()=>setFirst((page+1)*size)}
        aria-label={pt ? "Próxima página" : "Next page"}/>
    </div>
    {dressing ? <div className="wardrobe-groups" lang={lang} role="group" aria-label={pt ? "Categorias" : "Categories"}>
      {Object.entries(categories).map(([key,group])=>
        <button key={key} aria-pressed={category===key} onClick={()=>{
          setCategory(key);
          search("");
        }}>{group[lang]}</button>
      )}
    </div> : <div className="inventory-sort" role="status">
      {query ? <button onClick={()=>search("")}>{pt ? "Limpar busca" : "Clear search"}</button>
        : pt ? "Todos os vídeos" : "All videos"}
    </div>}
    {pages>1 && <span className="inventory-page" aria-live="polite">{page+1}/{pages}</span>}
    {!list.length && <p className="inventory-missing" role="status">
      {dressing ? (pt ? "Nenhum item encontrado" : "No items found") :
        (pt ? "Nenhum vídeo encontrado" : "No videos found")}
    </p>}
  </>;
}

export function RobCard({ lang, t, onClose }) {
  const [expanded, setExpanded] = useState(true);
  const pt = lang === "pt";
  return <div className="featured-work creator-card rob-card" data-expanded={expanded}>
    <Profile title="Rob" lang={lang} onClose={onClose} subtitle={pt ? "Editor de vídeos" : "Video editor"}
      outfit={{color:"#333333", feet:6044, body:4958, head:1066, hand:752, background:9236}}>
      <a href={CONTACT.xUrl} target="_blank" rel="noopener noreferrer" aria-label={pt ? "Perfil no X" : "X profile"}>
        <img src="/media/ui/emotes-1.png" alt=""/>
        <span aria-hidden="true">{pt ? "Perfil no X" : "X profile"}</span>
      </a>
      <a href={"mailto:" + CONTACT.email} aria-label={pt ? "Enviar e-mail" : "Send email"}>
        <img src="/media/ui/profile-mail-icon.png" alt=""/>
        <span aria-hidden="true">{pt ? "Enviar e-mail" : "Send email"}</span>
      </a>
    </Profile>
    <button className="inventory-tab" aria-label={pt ? "Contatos" : "Contact"}
      aria-controls="rob-contacts" aria-expanded={expanded} onClick={()=>setExpanded(open=>!open)}/>
    <div className="highlight-inventory" id="rob-contacts" hidden={!expanded}>
      <ContactPanel lang={lang} t={t} hideHeader/>
      <span className="inventory-sort">{pt ? "Contatos" : "Contact"}</span>
    </div>
  </div>;
}

export function CreatorCard({ creator, works, lang, t, selected, onSelect, onClose, onReview }) {
  const [expanded, setExpanded] = useState(true);
  const pt = lang === "pt";
  const videos = (pt ? "Vídeos de " : "Videos by ") + creator.name;
  const review = (pt ? "Depoimento de " : "Review by ") + creator.name;
  const toggle = () => setExpanded(open => !open);
  return <>
    <div className="featured-work creator-card" data-expanded={expanded}>
      <Profile title={creator.name} works={works} lang={lang} onClose={onClose}
        outfit={creator.outfit ?? {color:"#333333"}}>
        {creator.profile && <a href={creator.profile} target="_blank" rel="noopener noreferrer"
          aria-label={(pt ? "Perfil de " : "Profile of ") + creator.name}>
          <img src="/media/ui/emotes-1.png" alt=""/>
          <span aria-hidden="true">{pt ? "Ver perfil" : "View profile"}</span>
        </a>}
        {creator.comment && <button aria-label={review} onClick={onReview}>
          <img src="/media/ui/profile-mail-icon.png" alt=""/>
          <span aria-hidden="true">{pt ? "Ver feedback" : "Read review"}</span>
        </button>}
      </Profile>
      <button className="inventory-tab" aria-label={videos} aria-expanded={expanded}
        aria-controls="creator-videos" onClick={toggle}/>
      {creator.comment && <button className="inventory-tab" data-tab="review" aria-label={review} onClick={onReview}/>}
      <div className="highlight-inventory" id="creator-videos" hidden={!expanded}>
        <Inventory works={works} lang={lang} t={t} onSelect={onSelect} creatorName={videos}/>
      </div>
    </div>
    {selected && <HighlightPlayer item={selected} lang={lang} t={t} onClose={()=>onSelect(null)}/>}
  </>;
}

export default function HighlightInventory({ works, lang, t, onOpen, session }) {
  const [panel,setPanel] = useState(session.current.panel);
  const [outfit,setOutfit] = useState(session.current.outfit ?? defaultOutfit);
  const [selected,setSelected] = useState(null);
  const pt = lang === "pt";
  const title = pt ? "Destaques" : "Highlights";
  const tabs = {videos:pt ? "Vídeos em destaque" : "Featured videos", wardrobe:pt ? "Personalizar pinguim" : "Customize penguin"};
  function switchPanel(key) {
    session.current.panel = key;
    setPanel(key);
  }
  function change(next) {
    session.current.outfit = next;
    setOutfit(next);
  }
  return <>
    <div className="featured-work" data-panel={panel}>
      <Profile title={title} works={works} lang={lang} outfit={outfit} panel={panel}
        reset={()=>change(defaultOutfit)}/>
      {Object.entries(tabs).map(([key,label])=>
        <button key={key} type="button" className="inventory-tab" data-tab={key}
          aria-label={label} title={label} aria-controls="highlight-drawer"
          aria-pressed={panel===key} onClick={()=>switchPanel(key)}/>
      )}
      <div id="highlight-drawer" className="highlight-inventory">
        <Inventory key={panel} dressing={panel==="wardrobe"} works={works} lang={lang}
          t={t} outfit={outfit} onChange={change} onSelect={item=>{onOpen();setSelected(item);}}/>
      </div>
    </div>
    {selected && <HighlightPlayer item={selected} lang={lang} t={t} onClose={()=>setSelected(null)}/>}
  </>;
}
