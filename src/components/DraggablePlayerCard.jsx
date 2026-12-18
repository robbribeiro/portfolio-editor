import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Search } from "lucide-react";
import { colors, inventory, isEquipped, portraitItems, toggleItem } from "../data/visitorWardrobe";
import { PaperDoll } from "./PaperDoll";
import "./HighlightInventory.css";
import "./DraggablePlayerCard.css";

const groups = [
  ["all","Todos os itens","All items"], ["equipped","Em uso","Equipped"],
  ["favorites","Favoritos","Favorites"], ["color","Cores","Colors"],
  ["head","Cabeça","Head"], ["hair","Cabelos","Hair"], ["face","Rosto","Face"],
  ["neck","Pescoço","Neck"], ["body","Corpo","Body"], ["hand","Mãos","Hands"],
  ["feet","Pés","Feet"], ["background","Fundos","Backgrounds"],
  ["pin","Pins","Pins"], ["flag","Bandeiras","Flags"],
];
const normalize = text => text.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
const compactQuery = "(max-width:650px) and (orientation:portrait)";

export function Portrait({ playerLook }) {
  const color = colors.find(c=>c.key===playerLook.colorId) ?? colors[0];
  return <PaperDoll color={color.fill} layers={portraitItems(playerLook.items).map(item=>item.id)}/>;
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
  const filter = normalize(query.trim());
  const list = inventory.filter(item=>{
    if (group==="favorites" && !look.favorites.includes(item.id)) return false;
    if (group==="equipped" && !isEquipped(look,item)) return false;
    if (!["all","favorites","equipped"].includes(group) && group!==(item.category ?? item.slot)) return false;
    return normalize(item[lang]).includes(filter);
  });
  const size = compact ? 6 : 12;
  const pages = Math.ceil(list.length/size);
  const current = Math.max(0,Math.min(pages-1,page));
  const visible = list.slice(current*size,(current+1)*size);
  const search = pt ? "Buscar" : "Search";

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
      <input type="search" aria-label={search} placeholder={search} value={query}
        onChange={e=>{setQuery(e.target.value); setPage(0);}}/>
    </label>
    <div className="inventory-grid">
      {visible.map(item=><div key={item.id} className="inventory-piece">
        <button className="visitor-item" aria-label={item[lang]} aria-pressed={isEquipped(look,item)}
          onClick={()=>change(toggleItem(look,item))}>
          <img src={"/media/ui/wardrobe-"+item.id+".png"} alt="" draggable="false"/>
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
      <button aria-label={pt ? "Próxima página" : "Next page"} disabled={current+1>=pages} onClick={()=>setPage(current+1)}/>
    </div>
    <span className="inventory-page" aria-live="polite">{pages>1 && (current+1)+"/"+pages}</span>
    <div className="inventory-sort">
      <select aria-label={pt ? "Categoria" : "Category"} value={group}
        onChange={e=>{setGroup(e.target.value);setPage(0);setQuery("");}}>
        {groups.map(([key,br,en])=><option key={key} value={key}>{pt ? br : en}</option>)}
      </select>
    </div>
  </div>;
}

export default function DraggablePlayerCard({
  playerLook, onChangeLook, onTriggerAction, onClose, onMap, lang, stamps, roomCount,
}) {
  const pt = lang==="pt";
  const title = pt ? "Meu pinguim" : "My penguin";
  const [group,setGroup] = useState("all");
  const [tab,setTab] = useState("all");
  const [help,setHelp] = useState(false);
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
        const index = hitClothing(event);
        if (index>=0) onChangeLook(toggleItem(playerLook,portraitItems(playerLook.items)[index]));
      }} style={playerLook.background ?
        {backgroundImage:"url(/media/ui/photo-"+playerLook.background+".png)"} : undefined}>
        <Portrait playerLook={playerLook}/>
      </div>
      {playerLook.pin && <button className="visitor-pin" aria-label={pt ? "Retirar pin" : "Remove pin"}
        onClick={()=>onChangeLook({...playerLook,pin:null})}>
        <img alt="" draggable="false" src={"/media/ui/wardrobe-"+playerLook.pin+".png"}/>
      </button>}
      <span className="profile-member" aria-hidden="true"/>
      <h2 onPointerDown={startDrag} onPointerMove={move} onLostPointerCapture={()=>{drag.current=null;}}>{title}</h2>
      <button className="profile-x" aria-label={pt ? "Fechar cartão" : "Close card"} onClick={onClose}/>
      <div className="visitor-coins"><img src="/media/ui/profile-card-coin.png" alt=""/>
        {pt ? "Suas moedas" : "Your Coins"}: 0
      </div>
      <button className="visitor-stamps" onClick={onMap} aria-label={pt ? "Ver mapa das salas" : "View room map"}>
        <span/><span>{pt ? "Seus selos" : "Your Stamps"}: {stamps}/{roomCount}</span>
      </button>
      <button className="visitor-help" aria-label={pt ? "Ajuda e ações" : "Help and actions"}
        aria-expanded={help} onClick={()=>setHelp(!help)}/>
      {help && <div className="visitor-tips">
        <p>{pt ? "Clique em uma peça para vestir ou tirar. Use a estrela para marcar favoritos. Visite cada sala para ganhar um selo." :
          "Click an item to put it on or take it off. Star your favorites. Visit each room to collect a stamp."}</p>
        <p>{pt ? "Use o gongo ou o chocalho sem outras peças." : "Wear the gong or cowbell on its own."}</p>
        <button onClick={()=>{onTriggerAction("wave");onClose();}}>{pt ? "Acenar (W)" : "Wave (W)"}</button>
        <button onClick={()=>{onTriggerAction("dance");onClose();}}>{pt ? "Dançar (D)" : "Dance (D)"}</button>
        <button onClick={()=>{onChangeLook({...playerLook,colorId:"blue",items:[],background:9274,pin:null});setHelp(false);}}>
          {pt ? "Restaurar visual" : "Reset outfit"}
        </button>
      </div>}
    </div>
    {["all","favorites"].map(key=> (!tab || key===tab) &&
      <button key={key} className="inventory-tab" data-panel={key} aria-expanded={!!tab}
        aria-label={tab ? (pt ? "Recolher inventário" : "Collapse inventory") : key==="all" ?
          (pt ? "Abrir inventário" : "Open inventory") : (pt ? "Favoritos" : "Favorites")}
        onClick={()=>{setTab(tab ? null : key);setGroup(key);setHelp(false);}}/>)}
    {tab && <Drawer group={group} setGroup={setGroup} look={playerLook} change={onChangeLook}
      lang={lang} compact={compact}/>}
  </section>;

  return compact ? createPortal(<div className="visitor-mobile" onClick={e=>{e.stopPropagation();onClose();}}>
    {content}
  </div>,document.body) : content;
}

