import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ALL_WORKS, CREATORS } from "../data/portfolio";
import { sfx } from "../utils/sfx";
import ClientMail from "./ClientMail";
import { CreatorCard, RobCard } from "./HighlightInventory";
import ProjectCatalog from "./ProjectCatalog";
import "./IslandReader.css";

export default function IslandReader({ type, creator, lang, t, onClose, onVideoChange }) {
  const ref = useRef(null);
  const position = useRef({ selected: null, videos: 0, shorts: 0 });
  const [active, setActive] = useState(null);
  const mail = type === "mail";
  const [showReview, setShowReview] = useState(false);
  useLayoutEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  useEffect(() => {
    if (active == null) return;
    sfx.setVideoActive(true);
    onVideoChange?.(true);
    return () => {
      sfx.setVideoActive(false);
      onVideoChange?.(false);
    };
  }, [active, onVideoChange]);

  const rob = type === "rob";
  return <dialog ref={ref} className="island-reader" aria-label={rob ? "Rob" : mail ? t.clientsTitle : creator?.name ?? t.projectsTitle}
    onCancel={e => { if (e.target === e.currentTarget) onClose(); }} onPointerMove={e => e.stopPropagation()}
    onClick={e => {
      e.stopPropagation();
      if (e.target === ref.current || e.target.matches(".reader-creator,.reader-rob")) onClose();
    }}>
    <div className={"guide reader-" + type}>
      {rob ? <RobCard lang={lang} t={t} onClose={onClose}/> : type === "creator" ?
        <CreatorCard creator={creator} works={ALL_WORKS.filter(w => w.creatorId === creator.id)}
          lang={lang} t={t} selected={active} onSelect={setActive} onClose={onClose}
          onReview={() => setShowReview(true)}/> :
        mail ? <ClientMail creators={creator ? [creator] : CREATORS} lang={lang} t={t} onClose={onClose}/> :
        <ProjectCatalog works={ALL_WORKS} lang={lang} t={t} position={position}
          active={active} onPlay={setActive} onDismiss={onClose}/>}
    </div>
    {showReview && <IslandReader type="mail" creator={creator} lang={lang} t={t} onClose={() => setShowReview(false)}/>}
  </dialog>;
}
