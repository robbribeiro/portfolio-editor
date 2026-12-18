import { useLayoutEffect, useRef } from "react";
import { Globe } from "lucide-react";
import { PaperDoll } from "./PaperDoll";
import { drawSignature } from "./drawSignature";
import "./ModePicker.css";

function Signature({ line }) {
  const logo = useRef(null);
  useLayoutEffect(() => {
    const ctx = logo.current.getContext("2d");
    ctx.clearRect(0, 0, 1024, 400);
    ctx.save();
    ctx.translate(512, 232);
    ctx.lineJoin = "round";
    drawSignature(ctx, line);
    ctx.restore();
  }, [line]);
  return <h1>
    <span className="sr-only">ROB — {line}</span>
    <canvas aria-hidden="true" ref={logo} width="1024" height="400"/>
  </h1>;
}

function PenguinChoice({ name, hint, color, layers, onClick }) {
  return <button type="button" className="penguin-choice" onClick={onClick}>
    <span className="login-card">
      <span className="login-portrait" aria-hidden="true">
        <PaperDoll color={color} layers={layers}/>
      </span>
      <span className="sr-only">{name}</span>
      <svg className="login-name" viewBox="0 0 400 80" aria-hidden="true">
        <text x="200" y="40" textAnchor="middle" dominantBaseline="central">{name.toUpperCase()}</text>
      </svg>
    </span>
    <span className="login-hint">{hint}</span>
  </button>;
}

export default function ModePicker({ lang, setLang, onChoose }) {
  const pt = lang === "pt";
  return <main className="mode-picker">
    <div className="guide-top">
      <div className="guide-inner">
        <button className="guide-lang" type="button" onClick={() => setLang(pt ? "en" : "pt")}
          aria-label={pt ? "Switch to English" : "Mudar para português"}>
          <Globe/>{lang.toUpperCase()}
        </button>
      </div>
    </div>
    <Signature line={pt ? "EDITOR DE VÍDEOS" : "VIDEO EDITOR"}/>
    <h2>{pt ? "Escolha seu pinguim" : "Choose your penguin"}</h2>
    <div className="login-options">
      <PenguinChoice name={pt ? "Guiado" : "Guided"}
        hint={pt ? "Veja os projetos e entre em contato." : "View my work and get in touch."}
        color="#333333" layers={[4046, 481, 5209]} onClick={() => onChoose(false)}/>
      <PenguinChoice name={pt ? "Interativo" : "Interactive"}
        hint={pt ? "Explore a ilha e descubra os projetos." : "Explore the island to find my work."}
        color="#02A797" layers={[173, 407, 5420]} onClick={() => onChoose(true)}/>
    </div>
  </main>;
}
