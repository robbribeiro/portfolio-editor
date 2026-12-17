import { useRef, useState } from "react";
import { X, Hand, Music, Disc3, Store } from "lucide-react";
import { CP_COLORS, CP_ITEMS } from "../engine/drawPenguin";
import { sfx } from "../utils/sfx";

const paper = { redHoodie:4046, headphones:481, shades:101, beanie:438, clapper:5209 };

export function Portrait({ playerLook }) {
  const color = CP_COLORS.find(c => c.id === playerLook.colorId) ?? CP_COLORS[0];
  return <>
    <div className="rob-body" style={{backgroundColor:color.fill}} />
    <img alt="" src="/media/ui/paperdoll-paperdoll.png" loading="lazy" />
    {Object.keys(paper).filter(key => playerLook.items.includes(key)).map(key =>
      <img key={key} alt="" src={"/media/ui/paper-"+paper[key]+".png"} loading="lazy" />
    )}
  </>;
}

export default function DraggablePlayerCard({
  playerLook,
  onChangeLook,
  onTriggerAction,
  onJump,
  lang,
  t,
  onClose,
}) {
  const [pos, setPos] = useState({ x: 28, y: 54 });
  const dragRef = useRef(null);


  const startDrag = (e) => {
    e.stopPropagation();
    const card = e.currentTarget.parentElement;
    const stage = card.parentElement;
    const startX = e.clientX - card.offsetLeft;
    const startY = e.clientY - card.offsetTop;
    dragRef.current = { startX, startY };

    const onMove = (ev) => {
      if (!dragRef.current) return;
      setPos({
        x: Math.max(8, Math.min(ev.clientX - dragRef.current.startX, stage.clientWidth-card.offsetWidth-168)),
        y: Math.max(8, Math.min(ev.clientY - dragRef.current.startY, stage.clientHeight-card.offsetHeight-8)),
      });
    };
    const onUp = () => {
      dragRef.current = null;
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  };

  const toggleItem = (itemId) => {
    sfx.playClick();
    const item = CP_ITEMS[itemId];
    if (!item) return;
    const has = playerLook.items.includes(itemId);
    let next;
    if (has) {
      next = playerLook.items.filter((i) => i !== itemId);
    } else {
      // Replace any item occupying the same slot (e.g. head: headphones vs beanie)
      const sameSlotIds = Object.values(CP_ITEMS)
        .filter((it) => it.slot === item.slot)
        .map((it) => it.id);
      next = [...playerLook.items.filter((i) => !sameSlotIds.includes(i)), itemId];
    }
    onChangeLook({ ...playerLook, items: next });
  };

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      style={{ "--card-x": `${pos.x}px`, "--card-y": `${pos.y}px` }}
      className="rob-card"
    >
      <div className="rob-header" onPointerDown={startDrag}>ROB</div>
      <button type="button" className="atlas-close" aria-label="Close Player Card" onClick={onClose}><X /></button>
      <div className="rob-photo"><Portrait playerLook={playerLook} /></div>
      <div className="rob-buttons">
        <span>{t.role}</span>
          <div className="mt-0.5 flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                sfx.playClick();
                onTriggerAction("wave");
              }}
              title="Wave (W)"
              className="cp-dock-btn flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-white"
            >
              <Hand className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                sfx.playClick();
                onTriggerAction("dance");
              }}
              title="Dance (D)"
              className="cp-dock-btn flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-white"
            >
              <Music className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                sfx.playDoor();
                onClose();
                onJump("dance-club", "projects");
              }}
              title={t.projectsTitle}
              className="cp-dock-btn flex h-7 cursor-pointer items-center gap-1 rounded-lg px-2 text-[10px] font-extrabold text-white"
            >
              <Disc3 className="h-3.5 w-3.5" />
              <span>{t.projectsTitle}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                sfx.playDoor();
                onClose();
                onJump("loja", "contact");
              }}
              title={t.buildings.loja.sub}
              className="cp-dock-btn flex h-7 cursor-pointer items-center gap-1 rounded-lg px-2 text-[10px] font-extrabold text-white"
            >
              <Store className="h-3.5 w-3.5" />
            </button>
          </div>
      </div>
      <div className="rob-items">
          <div className="mb-1.5 text-[10px] font-extrabold uppercase tracking-wider text-sky-200">
            {lang === "pt" ? "Cor do Pinguim" : "Penguin Color"}
          </div>
          <div className="grid grid-cols-5 gap-1.5">
            {CP_COLORS.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  sfx.playClick();
                  onChangeLook({ ...playerLook, colorId: c.id });
                }}
                title={c.name}
                style={{ backgroundColor: c.fill }}
                className={`h-6 w-full cursor-pointer rounded-md border-2 transition hover:scale-105 ${
                  playerLook.colorId === c.id ? "border-white ring-2 ring-amber-300" : "border-slate-950/70"
                }`}
              />
            ))}
          </div>

          {/* Paper-Doll Items */}
          <div className="mt-2 mb-1 text-[10px] font-extrabold uppercase tracking-wider text-sky-200">
            {lang === "pt" ? "Itens" : "Items"}
          </div>
          <div className="grid grid-cols-1 gap-1">
            {Object.values(CP_ITEMS).map((it) => {
              const active = playerLook.items.includes(it.id);
              return (
                <button
                  key={it.id}
                  type="button"
                  onClick={() => toggleItem(it.id)}
                  className={`cursor-pointer truncate rounded-lg border px-2 py-1 text-left text-[10px] font-bold transition ${
                    active
                      ? "border-amber-300 bg-amber-300 text-slate-950"
                      : "border-sky-300/25 bg-[#00366b] text-sky-100 hover:bg-[#004f99]"
                  }`}
                >
                  {lang === "pt" ? it.namePt : it.nameEn}
                </button>
              );
            })}
          </div>
      </div>
    </div>
  );
}

