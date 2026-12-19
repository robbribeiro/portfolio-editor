import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Search } from "lucide-react";
import { byId, colors, inventory, puffles, iconUrl, isEquipped, portraitItems, portraitLayers, sceneItems, toggleItem } from "../data/visitorWardrobe";
import { drawPenguin } from "../engine/drawPenguin";
import { PaperDoll } from "./PaperDoll";
import "./HighlightInventory.css";
import "./DraggablePlayerCard.css";

const groups = [
  ["all","Todos os itens","All items"], ["equipped","Em uso","Equipped"],
  ["favorites","Favoritos","Favorites"], ["color","Cores","Colors"],
  ["head","Cabeça","Head"], ["hair","Cabelos","Hair"], ["face","Rosto","Face"],
  ["neck","Pescoço","Neck"], ["body","Corpo","Body"], ["hand","Mãos","Hands"],
  ["feet","Pés","Feet"], ["background","Fundos","Backgrounds"],
  ["portrait","Retratos","Portraits"], ["puffles","Puffles","Puffles"],
  ["animated","Na ilha","On the island"], ["card","Só no cartão","Card only"],
];
const normalize = text => text.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
const compactQuery = "(max-width:650px) and (orientation:portrait)";
const aliases = {
  black:"preto preta", white:"branco branca", red:"vermelho vermelha", blue:"azul",
  green:"verde", orange:"laranja", pink:"rosa", yellow:"amarelo amarela", purple:"roxo roxa",
  brown:"marrom castanho", gold:"ouro dourado", silver:"prata", gray:"cinza", grey:"cinza",
  hat:"chapeu gorro", cap:"bone", hair:"cabelo", wig:"peruca", glasses:"oculos",
  sunglasses:"oculos", scarf:"cachecol", necklace:"colar", tie:"gravata", wings:"asas",
  hoodie:"moletom", shirt:"camisa camiseta", jacket:"jaqueta casaco", dress:"vestido",
  costume:"fantasia traje", suit:"traje terno", guitar:"guitarra", shoes:"sapato tenis",
  sneakers:"tenis", boots:"botas", helmet:"capacete", crown:"coroa", headphones:"fones",
  christmas:"natal", snow:"neve", fire:"fogo", water:"agua", ice:"gelo", pirate:"pirata",
};
const searchIndex = new Map();
function matches(item,terms) {
  if (!terms.length) return true;
  if (!searchIndex.has(item.id)) {
    const group = groups.find(g=>g[0]===(item.category ?? item.slot));
    const words = normalize([item.pt,item.en,...(group ?? [])].join(" "));
    searchIndex.set(item.id,words+" "+words.split(/\W+/).map(w=>aliases[w] ?? "").join(" "));
  }
  return terms.every(term=>/^#?\d+$/.test(term)
    ? String(item.id)===term.replace("#","") : searchIndex.get(item.id).includes(term));
}

function Thumbnail({item}) {
  if (item.icon==="paper" && item.slot==="hand" && puffles.includes(item)) {
    return <span className="visitor-sprite" style={{
      width:"80%", aspectRatio:1, backgroundImage:"url("+iconUrl(item)+")",
      backgroundSize:"350%",
      backgroundPosition:"73% 78%",
    }}/>;
  }
  if (!item.preview) return <img src={iconUrl(item)} alt="" draggable="false"/>;
  const [file,x,y,w,h,width,height] = item.preview;
  return <span className="visitor-sprite" style={{
    aspectRatio:w+"/"+h, width:82*w/Math.max(w,h)+"%",
    backgroundImage:"url(/media/penguin/clothes/"+file+")",
    backgroundSize:100*width/w+"% "+100*height/h+"%",
    backgroundPosition:100*x/(width-w)+"% "+100*y/(height-h)+"%",
  }}/>;
}

// Some mascot accessories have a room atlas but no separate paper doll.
function RoomPortrait({look}) {
  const canvas = useRef(null);
  useEffect(()=>{
    const ctx = canvas.current.getContext("2d");
    const items = sceneItems(look.items);
    let timer;
    function paint() {
      ctx.clearRect(0,0,400,400);
      if (!drawPenguin(ctx,{x:200,y:327,scale:3.4,dir:"S",state:"idle",colorId:look.colorId,items},0))
        timer = setTimeout(paint,100);
    }
    paint();
    return ()=>clearTimeout(timer);
  },[look]);
  return <canvas ref={canvas} width="400" height="400" className="w-full"/>;
}

export function Portrait({ playerLook }) {
  const color = colors.find(c=>c.key===playerLook.colorId) ?? colors[0];
  if (playerLook.portrait) return <img src={"/media/ui/paper-"+playerLook.portrait+".png"} alt=""/>;
  if (portraitItems(playerLook.items).some(i=>i.sceneOnly)) return <RoomPortrait look={playerLook}/>;
  return <PaperDoll color={color.fill} layers={portraitLayers(playerLook.items)}/>;
}

// The paper layers are transparent 600px squares. Only the visible pixel
// under the pointer belongs to the item, starting with the topmost layer.
function hitClothing(event) {
  const layers = event.currentTarget.querySelectorAll("img");
  const sample = document.createElement("canvas");
  sample.width = sample.height = 1;
  const ctx = sample.getContext("2d",{willReadFrequently:true});
  for (let i=layers.length-1;i>0;i--) {
    const image = layers[i];
    if (!image.naturalWidth) continue;
    const box = image.getBoundingClientRect();
    const x = Math.floor((event.clientX-box.left)*image.naturalWidth/box.width);
    const y = Math.floor((event.clientY-box.top)*image.naturalHeight/box.height);
    ctx.clearRect(0,0,1,1);
    ctx.drawImage(image,x,y,1,1,0,0,1,1);
    if (ctx.getImageData(0,0,1,1).data[3]>48) return i-1;
  }
  return -1;
}

function Drawer({ look, change, lang, group, setGroup, compact }) {
  const pt = lang==="pt";
  const [query,setQuery] = useState("");
  const [page,setPage] = useState(0);
  const list = useMemo(()=>{
    const terms = normalize(query.trim()).split(/\s+/).filter(Boolean);
    return (group==="puffles" ? puffles : inventory).filter(item=>{
      const cardOnly = item.cardOnly || ["portrait","background"].includes(item.slot);
      switch(group) {
        case "puffles":
        case "all": break;
        case "favorites": if (!look.favorites.includes(item.id)) return false; break;
        case "equipped": if (!isEquipped(look,item)) return false; break;
        case "animated": if (cardOnly) return false; break;
        case "card": if (!cardOnly) return false; break;
        default: if (group!==(item.category ?? item.slot)) return false;
      }
      return matches(item,terms);
    });
  },[query,group,look]);
  const size = compact ? 6 : 12;
  const pages = Math.ceil(list.length/size);
  const current = Math.max(0,Math.min(pages-1,page));
  const visible = list.slice(current*size,(current+1)*size);
  const search = pt ? "Buscar" : "Search";
  const pageLabel = pt ? "Ir à página" : "Go to page";

  function favorite(id) {
    const favorites = look.favorites.includes(id) ? look.favorites.filter(f=>f!==id) : [...look.favorites,id];
    change({...look,favorites});
  }

  const wheelTime = useRef(0);
  function turnPage(event) {
    if (Math.abs(event.deltaY)<4 || event.timeStamp-wheelTime.current<220) return;
    wheelTime.current = event.timeStamp;
    const next = current+Math.sign(event.deltaY);
    if (next>=0 && next<pages) setPage(next);
  }
  return <div className="highlight-inventory" onWheel={turnPage}>
    <label className="inventory-search">
      <Search aria-hidden="true"/>
      <input type="search" aria-label={search} placeholder={pt ? "Nome ou ID" : "Name or ID"} value={query}
        onChange={e=>{setQuery(e.target.value); setPage(0);}}/>
    </label>
    <div className="inventory-grid">
      {visible.map(item=><div key={item.id} className="inventory-piece">
        <button className="visitor-item" aria-label={item[lang]} aria-pressed={isEquipped(look,item)}
          onClick={()=>change(toggleItem(look,item))}>
          <Thumbnail item={item}/>
          <span className="inventory-name" aria-hidden="true">{item[lang]} · #{item.id}
            {item.sceneOnly && (pt ? " · Só na ilha" : " · Island only")}
            {(item.cardOnly || item.slot==="portrait") && (pt ? " · Só no cartão" : " · Card only")}
          </span>
        </button>
        <button className="visitor-star" aria-label={(pt ? "Favorito, " : "Favorite, ")+item[lang]}
          aria-pressed={look.favorites.includes(item.id)} onClick={()=>favorite(item.id)}/>
      </div>)}
      {Array.from({length:size-visible.length},(_,i)=><span className="inventory-empty" key={i}/>)}
    </div>
    {!list.length && <span className="inventory-missing" role="status">
      {group==="favorites" && !look.favorites.length
        ? (pt ? "Marque a estrela de um item para guardá-lo aqui." : "Star an item to save it here.")
        : (pt ? "Nenhum item encontrado" : "No items found")}
    </span>}
    <div className="inventory-rail">
      <button aria-label={pt ? "Página anterior" : "Previous page"} disabled={!current} onClick={()=>setPage(current-1)}/>
      {pages>1 && <input type="range" aria-label={pageLabel} min={1} max={pages} value={current+1}
        onChange={e=>setPage(Number(e.target.value)-1)}/>}
      <button aria-label={pt ? "Próxima página" : "Next page"} disabled={current+1>=pages} onClick={()=>setPage(current+1)}/>
    </div>
    {pages>1 && <label className="inventory-page">
      <input key={current} type="text" inputMode="numeric" aria-label={pageLabel} defaultValue={current+1}
        onFocus={e=>e.target.select()} onKeyDown={e=>{if(e.key==="Enter") e.currentTarget.blur();}}
        onBlur={e=>{
          const n = Number(e.target.value);
          if (Number.isInteger(n) && n>=1 && n<=pages) setPage(n-1);
          else e.target.value=current+1;
        }}/>/{pages}
    </label>}
    <div className="inventory-sort">
      <select aria-label={pt ? "Categoria" : "Category"} value={group}
        onChange={e=>{setGroup(e.target.value);setPage(0);setQuery("");}}>
        {groups.map(([key,br,en])=><option key={key} value={key}>{pt ? br : en}</option>)}
      </select>
    </div>
  </div>;
}

export default function DraggablePlayerCard({
  playerLook, onChangeLook, onClose, lang,
}) {
  const pt = lang==="pt";
  const title = pt ? "Meu pinguim" : "My penguin";
  const [group,setGroup] = useState("all");
  const [tab,setTab] = useState("all");
  const [compact,setCompact] = useState(()=>matchMedia(compactQuery).matches);
  const [pos,setPos] = useState(null);
  const card = useRef(null);
  const drag = useRef(null);

  useEffect(()=>{
    const media = matchMedia(compactQuery);
    const resize = ()=>setCompact(media.matches);
    media.addEventListener("change",resize);
    return ()=>media.removeEventListener("change",resize);
  },[]);

  function startDrag(e) {
    if (compact || e.button!==0) return;
    const {left,top} = card.current.getBoundingClientRect();
    drag.current = {x:e.clientX-left,y:e.clientY-top};
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function move(e) {
    if (!drag.current) return;
    const frame = card.current.offsetParent;
    const bounds = frame.getBoundingClientRect();
    setPos({
      x:100*(e.clientX-bounds.left-frame.clientLeft-drag.current.x)/frame.clientWidth,
      y:100*(e.clientY-bounds.top-frame.clientTop-drag.current.y)/frame.clientHeight,
    });
  }

  const content = <section ref={card} className="visitor-card featured-work" aria-label={title} lang={lang}
    data-open={!!tab} style={pos ? {"--x":pos.x+"%","--y":pos.y+"%"} : undefined}
    onClick={e=>e.stopPropagation()} onKeyDown={e=>{if(e.key!=="Escape") e.stopPropagation();}}>
    <div className="highlight-profile">
      <div className="rob-photo" aria-hidden="true" onClick={event=>{
        if (playerLook.portrait) return onChangeLook({...playerLook,portrait:null});
        const index = hitClothing(event);
        if (index>=0) onChangeLook(toggleItem(playerLook,byId.get(parseInt(portraitLayers(playerLook.items)[index]))));
      }} style={playerLook.background ?
        {backgroundImage:"url(/media/ui/photo-"+playerLook.background+".png)"} : undefined}>
        <Portrait playerLook={playerLook}/>
      </div>
      <span className="profile-member" aria-hidden="true"/>
      <h2 onPointerDown={startDrag} onPointerMove={move} onLostPointerCapture={()=>{drag.current=null;}}>{title}</h2>
      <button className="profile-x" aria-label={pt ? "Fechar cartão" : "Close card"} onClick={onClose}/>
    </div>
    {["all","favorites"].map(key=> (!tab || key===tab) &&
      <button key={key} className="inventory-tab" data-panel={key} aria-expanded={!!tab}
        aria-label={tab ? (pt ? "Recolher inventário" : "Collapse inventory") : key==="all" ?
          (pt ? "Abrir inventário" : "Open inventory") : (pt ? "Favoritos" : "Favorites")}
        onClick={()=>{setTab(tab ? null : key);setGroup(key);}}/>)}
    {tab && <Drawer group={group} setGroup={setGroup} look={playerLook} change={onChangeLook}
      lang={lang} compact={compact}/>}
  </section>;

  return compact ? createPortal(<div className="visitor-mobile" onClick={e=>{e.stopPropagation();onClose();}}>
    {content}
  </div>,document.body) : content;
}

