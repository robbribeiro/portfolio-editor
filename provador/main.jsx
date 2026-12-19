import React, {useEffect,useMemo,useRef,useState} from "react";
import {createRoot} from "react-dom/client";
import {base,example,decode,encode,equip,linkFor} from "./look.js";
import {artwork,portrait} from "./render.js";

const groups={
  body:"Roupas",head:"Cabeça",hair:"Cabelos",face:"Rosto",neck:"Pescoço",hand:"Mãos",
  feet:"Calçados",puffles:"Puffles",flag:"Pins e bandeiras",photo:"Fundos",color:"Cores",
  all:"Todos os itens",worn:"Em uso",
};
const aliases={
  black:"preto preta",white:"branco branca",blue:"azul",green:"verde",red:"vermelho vermelha",
  pink:"rosa",purple:"roxo roxa",yellow:"amarelo amarela",orange:"laranja",brown:"marrom castanho",
  silver:"prata",gold:"ouro dourado",gray:"cinza",grey:"cinza",blonde:"loiro loira",
  shirt:"camisa camiseta",dress:"vestido",hoodie:"moletom",sweater:"sueter blusa",
  jacket:"jaqueta casaco",costume:"fantasia",suit:"traje terno",top:"blusa",skirt:"saia",
  hat:"chapeu",cap:"bone",toque:"gorro touca",crown:"coroa",helmet:"capacete",
  glasses:"oculos",sunglasses:"oculos escuros",headphones:"fones",mask:"mascara",
  shoes:"sapatos tenis",sneakers:"tenis",boots:"botas",scarf:"cachecol",necklace:"colar",
  wings:"asas",cape:"capa",guitar:"guitarra",balloon:"balao",watch:"relogio",gloves:"luvas",
  fire:"fogo",water:"agua",ice:"gelo",snow:"neve",christmas:"natal",pirate:"pirata",
};
const clean=s=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
const storageKey="rob-provador-v1";
function initial(items) {
  let hash=location.hash.slice(1);
  if (!hash) try { hash=localStorage.getItem(storageKey)||""; } catch {}
  if (!hash) return {look:example,name:""};
  const params=new URLSearchParams(hash);
  const look=decode(params.get("p")||"",items);
  return look ? {look,name:(params.get("n")||"").slice(0,24)} : {look:base,name:"",invalid:true};
}

function Tile({item,chosen,choose,load}) {
  const canvas=useRef(null);
  const [error,setError]=useState(false);
  useEffect(()=>{
    let active=true;
    load(item.icon).then(img=>{
      if (!active) return;
      const [x,y,w,h]=item.crop || [0,0,img.width,img.height];
      const k=(item.crop?100:120)/Math.max(w,h);
      const ctx=canvas.current.getContext("2d");
      ctx.clearRect(0,0,120,120);
      ctx.drawImage(img,x,y,w,h,60-w*k/2,60-h*k/2,w*k,h*k);
    }).catch(()=>{if(active)setError(true);});
    return ()=>{active=false;};
  },[item,load]);
  return <button className="tile" aria-label={item.label+" #"+item.id} aria-pressed={chosen}
    title={item.label+" · #"+item.id} onClick={()=>choose(item)}>
    <canvas width="120" height="120" ref={canvas}/>
    {error && <small>{item.label}</small>}
  </button>;
}

function Drawer({catalog,load,look,change}) {
  const [group,setGroup]=useState("body"),[query,setQuery]=useState(""),[page,setPage]=useState(0);
  const [compact,setCompact]=useState(()=>matchMedia("(max-width: 700px)").matches);
  useEffect(()=>{
    const media=matchMedia("(max-width: 700px)");
    const resize=()=>{setCompact(media.matches);setPage(0);};
    media.addEventListener("change",resize);
    return ()=>media.removeEventListener("change",resize);
  },[]);
  const filtered=useMemo(()=>{
    const terms=clean(query.trim()).split(/\s+/).filter(Boolean);
    return catalog.filter(item=>{
      if (group==="worn" && look[item.slot]!==item.id) return false;
      if (group!=="worn" && group!=="all" && group!==item.group && !(group==="head" && item.slot==="head")) return false;
      return terms.every(term=>/^#?\d+$/.test(term)?item.id===Number(term.replace("#","")):item.words.includes(term));
    });
  },[group,query,catalog,look]);
  const size=compact?12:20;
  const count=Math.max(1,Math.ceil(filtered.length/size)),current=Math.min(page,count-1);
  const turn=n=>setPage(Math.max(0,Math.min(count-1,n)));
  const start=useRef(null);
  function select(value) {setGroup(value);setPage(0);setQuery("");}
  return <section className="drawer" aria-label="Guarda-roupa">
    <div className="filters">
      <select aria-label="Categoria" value={group} onChange={e=>select(e.target.value)}>
        {Object.entries(groups).map(([key,title])=><option value={key} key={key}>{title}</option>)}
      </select>
      <input type="search" aria-label="Buscar por nome ou ID" placeholder="Buscar nome ou ID" value={query}
        onChange={e=>{if (!query && e.target.value) setGroup("all");setQuery(e.target.value);setPage(0);}}/>
    </div>
    <div className="tiles" onTouchStart={e=>{start.current=e.touches[0].clientX;}}
      onTouchEnd={e=>{const delta=start.current-e.changedTouches[0].clientX;if(Math.abs(delta)>55)turn(current+Math.sign(delta));}}>
      {filtered.slice(current*size,(current+1)*size).map(item=>
        <Tile key={item.id} item={item} chosen={look[item.slot]===item.id} load={load}
          choose={piece=>change(equip(look,piece))}/>)}
      {!filtered.length && <p className="missing">Nenhum item encontrado. <button onClick={()=>select("all")}>Ver todos</button></p>}
    </div>
    <div className="pages">
      <button className="worn" onClick={()=>select(group==="worn"?"all":"worn")}>{group==="worn"?"Ver todos":"Em uso ("+Object.keys(look).length+")"}</button>
      <button aria-label="Página anterior" disabled={!current} onClick={()=>turn(current-1)} className="arrow prev"/>
      <label><input key={current} type="text" inputMode="numeric" aria-label="Ir à página" defaultValue={current+1}
        onFocus={e=>e.target.select()} onKeyDown={e=>{if(e.key==="Enter")e.target.blur();}}
        onBlur={e=>{const n=Number(e.target.value);if(Number.isInteger(n)&&n>0&&n<=count)turn(n-1);e.target.value=current+1;}}/> de {count}</label>
      <button aria-label="Próxima página" disabled={current+1>=count} onClick={()=>turn(current+1)} className="arrow"/>
      <span aria-live="polite">{filtered.length.toLocaleString("pt-BR")} {filtered.length===1?"item":"itens"}</span>
    </div>
  </section>;
}

function Finish({look,name,preview,close}) {
  const ref=useRef(null),link=useRef(null);
  const [message,setMessage]=useState("");
  useEffect(()=>{ref.current.showModal();},[]);
  const url=linkFor(location.href,look,name);
  const text="Oi, Rob! Aqui está meu pinguim"+(name.trim()?" ("+name.trim()+")":"")+"!\n"+url;
  async function copy(){
    try {await navigator.clipboard.writeText(url);setMessage("Link copiado! Agora é só mandar para o Rob.");}
    catch {link.current.select();setMessage("Copie o link selecionado e envie para o Rob.");}
  }
  function download(){
    const a=document.createElement("a");
    a.download="pinguim-"+encode(look)+".png";
    a.href=preview.current.toDataURL("image/png");a.click();
  }
  return <dialog ref={ref} aria-labelledby="done" onCancel={close} onClick={e=>{if(e.target===ref.current)close();}}>
    <div className="share">
      <button aria-label="Voltar a editar" className="close" onClick={close}/>
      <h2 id="done">Pinguim pronto!</h2>
      <img alt="Seu cartão" src={preview.current.toDataURL()}/>
      <p>Envie este link para o Rob. Ele guarda todas as peças do seu pinguim.</p>
      <input aria-label="Link do pinguim" readOnly ref={link} value={url} onFocus={e=>e.target.select()}/>
      <button className="action" onClick={copy}>Copiar link</button>
      <a target="_blank" rel="noreferrer" className="action" href={WHATSAPP_URL+"?text="+encodeURIComponent(text)}>Enviar pelo WhatsApp</a>
      <button className="link" onClick={download}>Baixar foto em PNG</button>
      <p role="status">{message}</p>
    </div>
  </dialog>;
}

function App({catalog,items,load}) {
  const [first]=useState(()=>initial(items));
  const [look,setLook]=useState(first.look),[name,setName]=useState(first.name);
  const [history,setHistory]=useState([]),[done,setDone]=useState(false);
  const [ready,setReady]=useState(null),[error,setError]=useState(false),[retry,setRetry]=useState(0);
  const [notice,setNotice]=useState(first.invalid?"Link inválido. Comece de novo ou peça outro link.":"");
  const canvas=useRef(null);
  function change(next) {
    if (encode(look)===encode(next)) return;
    setHistory(list=>[...list.slice(-49),look]);
    setNotice("");setLook(next);
  }
  useEffect(()=>{
    let active=true;
    setError(false);
    portrait(look,items,load).then(card=>{
      if(!active)return;
      const ctx=canvas.current.getContext("2d");
      ctx.clearRect(0,0,840,840);ctx.drawImage(card,0,0);
      setReady(look);
    }).catch(()=>{if(active)setError(true);});
    return ()=>{active=false;};
  },[look,items,load,retry]);
  useEffect(()=>{
    if (ready!==look || notice) return;
    const url=linkFor(location.href,look,name);
    try {localStorage.setItem(storageKey,new URL(url).hash.slice(1));}catch{}
    window.history.replaceState(null,"",url);
  },[ready,look,name,notice]);
  useEffect(()=>{
    const open=()=>{
      const next=initial(items);setDone(false);setHistory([]);setLook(next.look);setName(next.name);
      setNotice(next.invalid?"Link inválido. Peça outro link.":"");
    };
    window.addEventListener("hashchange",open);
    return ()=>window.removeEventListener("hashchange",open);
  },[items]);
  return <main>
    <h1>Monte seu <em>pinguim!</em></h1>
    <div className="studio">
      <section className="player" aria-label="Meu pinguim">
        <input className="name" aria-label="Apelido do pinguim" value={name} placeholder="Seu apelido" maxLength={24} onChange={e=>setName(e.target.value)}/>
        <div className="photo" aria-busy={ready!==look}>
          <canvas width="840" height="840" ref={canvas} aria-label="Prévia do pinguim"/>
          {ready!==look && <div className="pending">{error?<button onClick={()=>setRetry(n=>n+1)}>Falha ao vestir. Tentar de novo</button>:"Vestindo…"}</div>}
        </div>
        <div className="swatches" aria-label="Cor do pinguim">
          {catalog.filter(x=>x.slot==="color").map(item=><button key={item.id} title={item.label} aria-label={item.label}
            style={{backgroundColor:item.fill}} aria-pressed={look.color===item.id} onClick={()=>change(equip(look,item))}/>)}
        </div>
      </section>
      <Drawer catalog={catalog} look={look} load={load} change={change}/>
      <div className="actions">
        <button className="action" disabled={!history.length} onClick={()=>{setLook(history.at(-1));setHistory(history.slice(0,-1));}}>Desfazer</button>
        <button className="action" onClick={()=>change({color:look.color})}>Limpar</button>
        <button className="action primary" disabled={ready!==look || error} onClick={()=>setDone(true)}>Concluir</button>
      </div>
    </div>
    <p className="hint">{notice || "Escolha uma peça para vestir. Toque de novo para tirar."}</p>
    {done && <Finish name={name} look={look} preview={canvas} close={()=>setDone(false)}/>}
  </main>;
}

const root=createRoot(document.getElementById("root"));
fetch("./catalog.json").then(r=>r.json()).then(({catalog,packs})=>{
  for(const item of catalog){
    const words=clean([item.label,item.en,groups[item.group]].join(" "));
    item.words=words+" "+words.split(/\W+/).map(word=>aliases[word]||"").join(" ");
  }
  root.render(<App catalog={catalog} items={new Map(catalog.map(i=>[i.id,i]))} load={artwork(packs)}/>);
}).catch(()=>root.render(<button className="action" onClick={()=>location.reload()}>Reabrir guarda-roupa</button>));
