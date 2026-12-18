import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ALL_WORKS, CREATORS } from "../data/portfolio";
import { sfx } from "../utils/sfx";
import ClientMail from "./ClientMail";
import ProjectCatalog from "./ProjectCatalog";
import "./IslandReader.css";

export default function IslandReader({ type, lang, t, onClose }) {
  const ref = useRef(null);
  const position = useRef({ selected: null, videos: 0, shorts: 0 });
  const [active, setActive] = useState(null);
  const mail = type === "mail";
  useLayoutEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  useEffect(() => {
    if (active == null) return;
    sfx.setVideoActive(true);
    return () => sfx.setVideoActive(false);
  }, [active]);

  return <dialog ref={ref} className="island-reader" aria-label={mail ? t.clientsTitle : t.projectsTitle}
    onCancel={onClose} onPointerMove={e => e.stopPropagation()}
    onClick={e => {
      e.stopPropagation();
      if (e.target === ref.current) onClose();
    }}>
    <div className={"guide reader-" + type}>
      {mail ? <ClientMail creators={CREATORS} lang={lang} t={t} onClose={onClose}/> :
        <ProjectCatalog works={ALL_WORKS} lang={lang} t={t} position={position}
          active={active} onPlay={setActive} onDismiss={onClose}/>}
    </div>
  </dialog>;
}
