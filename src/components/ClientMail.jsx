import { useRef, useState } from "react";
import { DiscordIcon } from "./RoomOverlays";
import PageCorner from "./PageCorner";
import "./ClientMail.css";

export default function ClientMail({ creators, lang, t, onClose }) {
  const [open, setOpen] = useState(true);
  const toggleRef = useRef(null);
  const [index, setIndex] = useState(0);
  const pt = lang === "pt";
  const client = creators[index];
  const count = client.projects ?? client.videos.length;
  const title = pt ? "Postais" : "Postcards";
  const message = typeof client.comment === "string" ? client.comment : client.comment[lang];
  const messages = creators.length === 1 ? (pt ? "mensagem" : "message") : (pt ? "mensagens" : "messages");

  function toggleAlbum() {
    setOpen(!open);
    requestAnimationFrame(() => toggleRef.current?.focus({ preventScroll: true }));
  }

  return <div className="client-window" id="clientes">
    <h2 id="clients-title" className="sr-only">{t.clientsTitle}</h2>
    <button className={open ? "mail-desk" : "mail-desk mail-open"} inert={open}
      ref={open ? null : toggleRef} aria-expanded={open} onClick={toggleAlbum}
      aria-label={pt ? "Abrir cartas" : "Open postcards"}>
      <span className="mail-pen" aria-hidden="true" />
      <span className="mail-note">{creators.length}{"\n"}{messages}</span>
    </button>
    <article className="mail-album" inert={!open} aria-live="polite">
      <header className="mail-sender">
        <h3>{title}</h3>
        <a className="client-profile" href={client.profile} target="_blank" rel="noopener noreferrer">
          <img src={client.avatar} alt="" loading="lazy" decoding="async" />
          <span><strong>{client.name}</strong>
            <small>{count} {count === 1 ? t.projectSingular : t.projectPlural}</small>
            <span className="client-channel">{t.viewChannel}</span>
          </span>
        </a>
        <img className="mail-carrier" src={client.postcard ?? "/media/ui/folio-penguin.png"} alt="" loading="lazy" decoding="async" />
      </header>
      <div className="mail-letter">
        <p><img src="/media/ui/mailbook-send.png" alt="" />{pt ? "Para Rob" : "To Rob"}</p>
        <blockquote>{message}</blockquote>
        <footer><DiscordIcon />{t.viaDiscord}</footer>
      </div>
      {[[-1, pt ? "Carta anterior" : "Previous postcard"], [1, pt ? "Próxima carta" : "Next postcard"]].map(([step, label]) => (
        <button key={step} className={step < 0 ? "mail-back" : "mail-forward"} aria-label={label}
          disabled={!creators[index + step]} onClick={() => setIndex(index + step)}>
          <PageCorner sprite={step < 0 ? "mailbook-page_left" : "mailbook-page_right"} />
        </button>
      ))}
    </article>
    {open && <button className="mail-close" ref={toggleRef} aria-expanded={open}
      aria-label={pt ? "Fechar álbum" : "Close album"} onClick={onClose ?? toggleAlbum}>
      <PageCorner sprite="mailbook-close" />
    </button>}
  </div>;
}
