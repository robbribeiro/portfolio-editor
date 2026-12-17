import SurfBreak from "./SurfBreak";
import { DiscordIcon } from "./RoomOverlays";
import "./ClientFlyer.css";

// The horizontal rails stay at their natural height as the review grows.
function Bamboo({x,y,angle=0,segments=10,length=830}) {
  return <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${length/(segments*83)} 1)`}>
    {Array.from({length:segments},(_,i)=><use key={i} href="#cane" x={83*i}/>)}
  </g>;
}

function Rail({x,position}) {
  return <svg className={`flyer-rail ${position}`} viewBox="0 0 1000 50" aria-hidden="true">
    <Bamboo x={x} y={25}/>
    <use href="#binding" x={x} y="25"/>
    <use href="#binding" x={x+830} y="25"/>
  </svg>;
}

function FlyerHeader({title,subtitle}) {
  return <div className="flyer-header">
    <svg aria-hidden="true" viewBox="0 0 1000 160">
      <defs>
        <linearGradient id="flyer-gold" x2="0" y2="1">
          <stop stopColor="#fff6c1"/><stop offset=".52" stopColor="#f4d790"/>
          <stop offset="1" stopColor="#c89850"/>
        </linearGradient>
        <linearGradient id="bamboo" x2="0" y2="1">
          <stop stopColor="#fff1b5"/><stop offset=".3" stopColor="#e9cd84"/>
          <stop offset=".72" stopColor="#c49e57"/><stop offset="1" stopColor="#997035"/>
        </linearGradient>
        <g id="cane">
          <path d="M-2-12Q36-6 84-12V12Q40 6-2 12Z" stroke="#201609" strokeWidth="3" fill="url(#bamboo)"/>
          <path d="M1-9Q-4-1 1 9L3 1Z" fill="#62441e"/>
          <path d="M6-7Q35-3 75-7" stroke="#fff1b3" strokeWidth="2" fill="none"/>
        </g>
        <g id="binding" stroke="#241409" strokeLinejoin="round" strokeWidth="3">
          <path d="M-12-17H12L10-10L17-12V12L10 10L12 17H-12L-10 10L-17 12V-12L-10-10Z" fill="url(#bamboo)"/>
          <path d="M-17-16L17 16M-17 16L17-16" stroke="#491309" strokeWidth="9" strokeLinecap="round"/>
          <path d="M-17 14L16-17M-16-17L-6-8" stroke="#a75130" strokeWidth="2"/>
        </g>
      </defs>
      <path d="M23 163L41 5H979L961 163" stroke="#090e13" strokeWidth="7" fill="white"/>
      <path d="M39 163L55 20H962L945 163" fill="#00c8f4"/>
      <path fill="#00a6d4" d="M39 163L53 44Q95 38 94 78Q91 96 78 79Q62 66 72 91Q78 113 148 113H950L945 163Z"/>
      <text x="510" y="96" textAnchor="middle" fill="url(#flyer-gold)" transform="skewX(-6)">{title.toUpperCase()}</text>
      <g transform="translate(914 59)" stroke="#005383" strokeWidth="4">
        <circle r="30" fill="#008ad3" stroke="#00a3c7"/>
        <circle r="25" fill="#6cdfff"/>
        <circle r="19" fill="#e0f8ff" stroke="#1393c9"/>
        <path d="M-8-11L8 11M8-11L-8 11" strokeWidth="6" strokeLinecap="round"/>
      </g>
    </svg>
    <h2 id="clients-title" className="sr-only">{title}</h2>
    <p>{subtitle}</p>
  </div>;
}

function FlyerBeach() {
  return <>
    <svg className="flyer-beach" aria-hidden="true" viewBox="0 0 1000 340" preserveAspectRatio="none">
      <defs>
        <linearGradient id="sky" x2="0" y2="1">
          <stop stopColor="#a8dcfa"/><stop offset=".68" stopColor="#effaff"/>
        </linearGradient>
        <clipPath id="review-shore"><path d="M85 0H915L940 340H110Z"/></clipPath>
      </defs>
      <path d="M23-1L48 341H986L961-1" stroke="#090e13" strokeWidth="7" fill="white"/>
      <path d="M39-1L64 341H970L945-1" fill="#00c8f4"/>
      <g clipPath="url(#review-shore)">
        <g transform="translate(0 -36)">
        <path fill="url(#sky)" d="M80 0H950V340H80Z"/>
        <path fill="white" stroke="#9bc3d4" strokeWidth="2" d="M75 128Q128 98 156 149Q196 137 208 175Q240 162 266 199H75ZM764 199Q783 162 828 167Q847 114 903 136Q923 90 953 94V199Z"/>
        <path fill="#00a2cd" d="M75 193H950V273H75Z"/>
        <path fill="#067fb1" d="M75 201H950V273H75Z"/>
        <path fill="#82def4" d="M113 215L211 211L175 216L193 218ZM346 225L522 214L416 224L457 227Z"/>
        <path fill="#dbe9ee" d="M78 260Q330 208 553 235T960 229V344H78Z"/>
        <path fill="white" d="M76 274Q256 224 520 241T957 239V385H76Z"/>
        </g>
      </g>
      <Bamboo x={85} y={0} angle={85.8} length={341} segments={5}/>
      <Bamboo x={915} y={0} angle={85.8} length={341} segments={5}/>
    </svg>
    <Rail x={85} position="rail-top"/>
  </>;
}

function FlyerWave() {
  return <div className="flyer-wave">
    <svg viewBox="0 0 1000 270" aria-hidden="true">
      <path d="M48-1L15 265H953L986-1" fill="white" stroke="#090e13" strokeWidth="7"/>
      <path d="M64-1L34 249H939L970-1" fill="#00c8f4"/>
      <SurfBreak/>
      <Bamboo x={110} y={0} angle={98.65} length={233} segments={4}/>
      <Bamboo x={940} y={0} angle={98.65} length={233} segments={4}/>
      <Bamboo x={75} y={230}/>
      <use href="#binding" x="75" y="230"/>
      <use href="#binding" x="905" y="230"/>
    </svg>
    <Rail x={110} position="rail-top"/>
  </div>;
}

export default function ClientFlyer({creators,lang,t}) {
  return <div className="client-window" id="clientes">
    <FlyerHeader title={t.clientsTitle} subtitle={lang==="pt"?"Quem já editou comigo":"Clients I’ve worked with"}/>
    <div className="flyer-content">
      <FlyerBeach/>
      {creators.map(c=>{
        const count = c.projects ?? c.videos.length;
        return <article key={c.id}>
          <a className="client-profile" href={c.profile} target="_blank" rel="noopener noreferrer">
            <span className="client-avatar"><img src={c.avatar} alt=""/></span>
            <span className="client-info">
              <strong>{c.name}</strong>
              <small>{count} {count===1?t.projectSingular:t.projectPlural}</small>
              <span className="client-channel">{t.viewChannel}</span>
            </span>
          </a>
          <blockquote>
            “{typeof c.comment==="string"?c.comment:c.comment[lang]}”
            <footer><DiscordIcon/>{t.viaDiscord}</footer>
          </blockquote>
        </article>;
      })}
    </div>
    <FlyerWave/>
  </div>;
}
