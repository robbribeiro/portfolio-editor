import { useState } from "react";
import { DiscordIcon } from "./RoomOverlays";
import "./ClientMail.css";

export default function ClientMail({ creators, lang, t }) {
  const [open, setOpen] = useState(true);
  const [index, setIndex] = useState(0);
  const pt = lang === "pt";
  const client = creators[index];
  const count = client.projects ?? client.videos.length;
  const title = pt ? "Postais" : "Postcards";
  const message = typeof client.comment === "string" ? client.comment : client.comment[lang];

  return <div className="client-window" id="clientes">
    <h2 id="clients-title" className="sr-only">{t.clientsTitle}</h2>
    <div className="mail-desk" aria-hidden="true" />
    <article className="mail-album" hidden={!open} aria-live="polite">
      <header className="mail-sender">
        <h3>{title}</h3>
        <a className="client-profile" href={client.profile} target="_blank" rel="noopener noreferrer">
          <img src={client.avatar} alt="" />
          <span><strong>{client.name}</strong>
            <small>{count} {count === 1 ? t.projectSingular : t.projectPlural}</small>
            <span className="client-channel">{t.viewChannel}</span>
          </span>
        </a>
        <img className="mail-carrier" src={client.postcard ?? "/media/ui/folio-penguin.png"} alt="" />
      </header>
      <div className="mail-letter">
        <p><img src="/media/ui/mailbook-send.png" alt="" />{pt ? "Para Rob" : "To Rob"}</p>
        <blockquote>{message}</blockquote>
        <footer><DiscordIcon />{t.viaDiscord}</footer>
      </div>
      {[[-1, pt ? "Carta anterior" : "Previous postcard"], [1, pt ? "Próxima carta" : "Next postcard"]].map(([step, label]) => (
        <button key={step} className={step < 0 ? "mail-back" : "mail-forward"} aria-label={label}
          disabled={!creators[index + step]} onClick={() => setIndex(index + step)} />
      ))}
    </article>
    <button className={open ? "mail-close" : "mail-open"} aria-expanded={open}
      aria-label={open ? (pt ? "Fechar álbum" : "Close album") : (pt ? "Abrir cartas" : "Open postcards")}
      onClick={() => setOpen(!open)}>
      {!open && <span>{creators.length} {pt ? (creators.length === 1 ? "mensagem" : "mensagens") : (creators.length === 1 ? "message" : "messages")}</span>}
    </button>
  </div>;
}
