import { Volume2, VolumeX } from "lucide-react";
import "./GameDock.css";

const emotes = [1,2,13,3,4,18,5,6,29,7,8,24,9,10,26,11,28,17,30,12,16];
const labels = {
  pt: ["Gargalhada","Sorriso","Café","Neutro","Triste","Jogo","Surpresa","Língua","Pipoca","Piscadinha","Enjoado","Pizza","Bravo","Decepcionado","Sorvete","Confuso","Bolo","Trevo","Coração","Ideia","Flor"],
  en: ["Laugh","Smile","Coffee","Neutral","Sad","Game","Surprise","Tongue","Popcorn","Wink","Sick","Pizza","Angry","Disappointed","Ice cream","Confused","Cake","Clover","Heart","Idea","Flower"],
};
const art = name => "/media/ui/" + name + ".png";

function DockButton({ label, icon, active, onClick, children, submit = false }) {
  return (
    <button className="dock-key" type={submit ? "submit" : "button"} aria-label={label}
      title={label} aria-pressed={active} onClick={onClick}>
      {icon ? <img src={art(icon)} alt="" draggable={false} /> : children}
    </button>
  );
}

export default function GameDock({
  lang, t, scene, menu, setMenu, sendEmote, triggerAction, snowballMode, setSnowballMode,
  chatInputRef, handleChatSubmit, chatText, setChatText, playerCardOpen, setPlayerCardOpen,
  onChangeScene, onLangChange, sfxEnabled, onToggleSfx, onOpenOverlay,
}) {
  const pt = lang === "pt";
  const chat = pt ? "Digite para falar..." : "Type to chat...";
  function select(next = null) {
    setMenu(next === menu ? null : next);
    setSnowballMode(false);
  }
  function action(name, direction) {
    select();
    triggerAction(name, direction);
  }
  return (
    <div className="game-dock">
      <DockButton icon="chat-icon" label={chat} onClick={() => {
        select();
        chatInputRef.current.focus();
      }} />
      <div className="dock-group">
        <DockButton icon="emote-icon" label="Emotes (E)" active={menu === "emotes"}
          onClick={() => select("emotes")} />
        {menu === "emotes" && (
          <div className="dock-menu emote-picker" role="group" aria-label="Emotes">
            {emotes.map((id,i) => (
              <button key={id} type="button" aria-label={labels[lang][i]} title={labels[lang][i]} onClick={() => sendEmote(id)}>
                <img src={art("emotes-"+id+"-small")} alt="" />
              </button>
            ))}
            <button type="button" className="touch-emote" aria-label={pt ? "Pum" : "Toot"} onClick={() => sendEmote(19)}>
              <img src={art("emotes-19")} alt="" />
            </button>
          </div>
        )}
      </div>
      <div className="dock-group">
        <DockButton icon="action-icon" label={pt ? "Ações" : "Actions"} active={menu === "actions"}
          onClick={() => select("actions")} />
        {menu === "actions" && (
          <div className="dock-menu action-picker">
            {["dance","wave"].map((name,i) => (
              <button type="button" key={name} title={(pt ? ["Dançar (D)","Acenar (W)"] : ["Dance (D)","Wave (W)"])[i]}
                onClick={() => action(name)}>
                <img src={art(name)} alt={pt ? ["Dançar","Acenar"][i] : name} />
              </button>
            ))}
            <div className="sit-picker">
              {["NW","NE","SW","SE"].map((dir,i) => (
                <button type="button" key={dir} onClick={() => action("sit",dir)}
                  title={(pt ? "Sentar " : "Sit ") + (pt ? ["↖ NO","↗ NE","↙ SO","↘ SE"][i] : dir)} />
              ))}
            </div>
          </div>
        )}
      </div>
      <DockButton icon="snowball-icon" label={pt ? "Bola de neve (T)" : "Snowball (T)"}
        active={snowballMode} onClick={() => {
          setMenu(null);
          setSnowballMode(v => !v);
        }} />
      <form onSubmit={handleChatSubmit} className="dock-chat">
        <input ref={chatInputRef} value={chatText} maxLength={48} aria-label={chat} placeholder={chat}
          onFocus={() => setMenu(null)} onChange={e => setChatText(e.target.value)} />
        <DockButton submit icon="chat-icon" label={pt ? "Enviar" : "Send"} />
      </form>
      <DockButton icon="badge-member" label={pt ? "Meu pinguim" : "My penguin"} active={playerCardOpen}
        onClick={() => { select(); setPlayerCardOpen(v => !v); }} />
      <DockButton icon="igloo-icon" label={scene === "plaza" ? t.mapBtn : t.backToPlaza}
        onClick={() => { select(); scene === "plaza" ? onOpenOverlay("map") : onChangeScene("plaza"); }} />
      <DockButton label={pt ? "English" : "Português"} onClick={() => { select(); onLangChange(pt ? "en" : "pt"); }}>
        {lang.toUpperCase()}
      </DockButton>
      <DockButton label={sfxEnabled ? t.sfxOn : t.sfxOff} active={sfxEnabled} onClick={onToggleSfx}>
        {sfxEnabled ? <Volume2 /> : <VolumeX />}
      </DockButton>
    </div>
  );
}
