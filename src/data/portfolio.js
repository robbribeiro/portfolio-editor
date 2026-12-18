/* =====================================================================
   CONFIGURAÇÃO DO PORTFÓLIO — edite somente aqui para adicionar vídeos,
   clientes ou alterar contatos.
   ===================================================================== */

export const R2_URL = "https://pub-eb37250f44fb4416a2e6ba4cbace09ae.r2.dev";

export const CONTACT = {
  whatsappUrl: "https://wa.me/5561991036176",
  discordUser: "rob.rb",
  discordUrl: "",
  xUrl: "https://x.com/robrb_",
  email: "robson040303@gmail.com",
};

export const HERO_PHRASES = {
  pt: [
    "o algoritmo adora.",
    "nenhum segundo morto na timeline.",
    "corte seco antes da piada esfriar.",
    "três horas de VOD viram 45 segundos.",
    "legenda que acompanha o caos.",
    "feito pra não rolar pro próximo.",
    "o bruto era bom, o corte deixou melhor.",
  ],
  en: [
    "the algorithm loves it.",
    "zero dead air on the timeline.",
    "hard cut before the joke goes stale.",
    "three hours of VOD down to 45 seconds.",
    "captions that keep up with the chaos.",
    "built so nobody swipes past.",
    "the raw clip was good. the cut made it land.",
  ],
};

export const FEATURED_ID = "c01-v01";

export const CREATORS = [
  {
    id: "anaxts9",
    name: "anaxts9",
    outfit: { color: "#ff3399", body: 224, head: 657, background: 986 },
    handle: "@anaxts9",
    avatar: "assets/images/anaxts9/fotoperfilana.png",
    postcard: "/media/ui/postcard-14.png",
    profile: "https://www.instagram.com/anaxts9/",
    projects: 9,
    comment: {
      pt: "Editor cronicamente online que adapta a edição para o seu tipo de humor, entrega os trampos rápido e é muito gente boa, recomendo 🫵🏻🩷",
      en: "Chronically online editor who adapts the edit to your sense of humor, delivers fast, and is super chill, I recommend 🫵🏻🩷",
    },
    videos: [
      { id: "c01-v01", title: "Sai amiga sai", ratio: "9:16", video: "assets/videos/anaxts9/saiamigasai-reeditado.mp4", thumb: "assets/thumbnails/anaxts9/saiamigasaithumb.jpg", link: "" },
      { id: "c01-v02", title: "PC explodindo", ratio: "9:16", video: "assets/videos/anaxts9/pcexplodindo-reeditado.mp4", thumb: "assets/thumbnails/anaxts9/thumbpcexplodindo.jpg", link: "https://www.instagram.com/p/DbbqfNwxEYj/" },
      { id: "c01-v03", title: "Melhores momentos God of War", ratio: "9:16", video: "assets/videos/anaxts9/melhoresmomentos-godofwar-reeditado.mp4", thumb: "assets/thumbnails/anaxts9/bannergodofwaranaxts9.jpg", link: "https://www.instagram.com/reel/DfDWTjYhu9w/" },
      { id: "c01-v04", title: "Ratatui", ratio: "9:16", video: "assets/videos/anaxts9/ratatui-reeditado.mp4", thumb: "assets/thumbnails/anaxts9/thumbnailratatui.jpg", link: "https://www.instagram.com/reel/DdXNrIPBkgy/" },
      { id: "c01-v05", title: "Bonnie nao gosta de modao 🥲", ratio: "9:16", video: "https://www.youtube.com/shorts/VsWjxL3IdsI", thumb: "assets/thumbnails/anaxts9/c01-v05.jpg", link: "https://www.youtube.com/shorts/VsWjxL3IdsI" },
      { id: "c01-v06", title: "Fugir dela é muito agoniante", ratio: "9:16", video: "https://www.youtube.com/shorts/KRIsvjzzoeg", thumb: "assets/thumbnails/anaxts9/c01-v06.jpg", link: "https://www.youtube.com/shorts/KRIsvjzzoeg" },
      { id: "c01-v07", title: "bagunças do dia", ratio: "9:16", video: "https://www.youtube.com/shorts/TViF7G9IQ-4", thumb: "assets/thumbnails/anaxts9/c01-v07.jpg", link: "https://www.youtube.com/shorts/TViF7G9IQ-4" },
      { id: "c01-v08", title: "bebam agua", ratio: "9:16", video: "https://www.youtube.com/shorts/WiVdYowktYE", thumb: "assets/thumbnails/anaxts9/c01-v08.jpg", link: "https://www.youtube.com/shorts/WiVdYowktYE" },
      { id: "c01-v09", title: "PC NAO TA AGUENTANDO", ratio: "9:16", video: "https://www.youtube.com/shorts/-PqEir5Yv34", thumb: "assets/thumbnails/anaxts9/c01-v09.jpg", link: "https://www.youtube.com/shorts/-PqEir5Yv34" },
    ],
  },
];

export const I18N = {
  pt: {
    pageTitle: "ROB — Editor de vídeos",
    role: "Editor de vídeos",
    plazaName: "Centro",
    plazaHintDesktop: "Clique em um prédio para entrar ou ande pela praça com clique / WASD",
    plazaHintMobile: "Toque em um prédio para explorar o portfólio",
    buildings: {
      cafe: { sign: "CAFÉ", sub: "Clientes", desc: "Quem já editou comigo e o que achou" },
      "dance-club": { sign: "DANCE CLUB", sub: "Projetos", desc: "Shorts, Reels e vídeos editados" },
      loja: { sign: "LOJA", sub: "Contato", desc: "Orçamentos, Discord, WhatsApp e redes" },
    },
    backToPlaza: "Sair para o Centro",
    mapTitle: "Mapa do Centro",
    mapBtn: "Mapa",
    sfxOn: "Silenciar música e efeitos",
    sfxOff: "Ativar música e efeitos",
    enter: "Entrar",
    projectsTitle: "Projetos",
    projectsSub: "Passe o mouse para preview silencioso ou clique para assistir com áudio.",
    tabAll: "Todos",
    tabVideos: "Videos",
    tabShorts: "Shorts",
    emptyFilter: (f) => `Nenhum conteúdo em ${f.toUpperCase()} por enquanto.`,
    clientsTitle: "Clientes",
    clientsSub: "Criadores que confiam na minha edição.",
    projectSingular: "projeto",
    projectPlural: "projetos",
    viewChannel: "Ver canal ↗",
    viaDiscord: "via Discord",
    contactTitle: "Me chame para conversar!",
    contactSub: "Mande sua ideia, VOD ou referência — respondo rápido pelo Discord ou WhatsApp.",
    discordCopied: "Discord copiado: ",
    discordMy: "Meu Discord: ",
    copied: "Copiado!",
    playLabel: (t) => `Reproduzir ${t}`,
  },
  en: {
    pageTitle: "ROB — Video Editor",
    role: "Video Editor",
    plazaName: "Town Center",
    plazaHintDesktop: "Click a building to enter, or walk around with click / WASD",
    plazaHintMobile: "Tap any building to explore the portfolio",
    buildings: {
      cafe: { sign: "CAFÉ", sub: "Clients", desc: "Creators I edit for and their feedback" },
      "dance-club": { sign: "DANCE CLUB", sub: "Projects", desc: "Shorts, Reels & edited videos" },
      loja: { sign: "SHOP", sub: "Contact", desc: "Bookings, Discord, WhatsApp & socials" },
    },
    backToPlaza: "Back to Town",
    mapTitle: "Town Map",
    mapBtn: "Map",
    sfxOn: "Mute music and effects",
    sfxOff: "Enable music and effects",
    enter: "Enter",
    projectsTitle: "Projects",
    projectsSub: "Hover for a silent preview or click to watch with audio.",
    tabAll: "All",
    tabVideos: "Videos",
    tabShorts: "Shorts",
    emptyFilter: (f) => `No content in ${f.toUpperCase()} yet.`,
    clientsTitle: "Clients",
    clientsSub: "Creators who trust my edits.",
    projectSingular: "project",
    projectPlural: "projects",
    viewChannel: "View channel ↗",
    viaDiscord: "via Discord",
    contactTitle: "Reach out and let's talk!",
    contactSub: "Send your idea, VOD, or reference — I reply fast on Discord or WhatsApp.",
    discordCopied: "Discord copied: ",
    discordMy: "My Discord: ",
    copied: "Copied!",
    playLabel: (t) => `Play ${t}`,
  },
};

export function mediaSrc(p) {
  if (!p) return "";
  if (/^https?:\/\//i.test(p) || !R2_URL) return p;
  return `${R2_URL.replace(/\/+$/, "")}/${p.replace(/^\/+/, "")}`;
}

export function ytId(u) {
  try {
    const p = new URL(u, window.location.href);
    const h = p.hostname.replace(/^(www|m)\./, "");
    if (h === "youtu.be") return p.pathname.slice(1).split("/")[0] || "";
    if (h === "youtube.com") {
      const m = p.pathname.match(/^\/(shorts|embed)\/([\w-]+)/);
      return m ? m[2] : p.searchParams.get("v") || "";
    }
  } catch {
    // ignore invalid URLs
  }
  return "";
}

export function ytEmbed(u, start = 0) {
  const id = ytId(u);
  const st = start > 0.5 ? `&start=${Math.floor(start)}` : "";
  return id ? `https://www.youtube.com/embed/${id}?autoplay=1&rel=0&playsinline=1${st}` : "";
}

export function linkLabel(u) {
  try {
    const h = new URL(u).hostname;
    if (/youtu/.test(h)) return "YouTube ↗";
    if (/tiktok/.test(h)) return "TikTok ↗";
    if (/instagram/.test(h)) return "Instagram ↗";
  } catch {
    // ignore
  }
  return "Original ↗";
}

export const ALL_WORKS = CREATORS.flatMap((c) =>
  (c.videos || []).map((v) => ({
    ...v,
    type: v.ratio === "16:9" ? "videos" : "shorts",
    creatorId: c.id,
    creatorName: c.name,
    creatorAvatar: c.avatar,
    creatorProfile: c.profile,
  }))
);
